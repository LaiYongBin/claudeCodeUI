package claude

import (
	"bufio"
	"context"
	"encoding/json"
	"fmt"
	"os/exec"
	"sync"

	"github.com/wailsapp/wails/v2/pkg/runtime"
)

// StreamEvent represents a streamed event from Claude Code CLI
type StreamEvent struct {
	Type    string          `json:"type"`
	Content json.RawMessage `json:"content,omitempty"`
	Error   string          `json:"error,omitempty"`
}

// Service manages Claude Code CLI processes
type Service struct {
	ctx       context.Context
	mu        sync.Mutex
	processes map[string]*exec.Cmd
	cancels   map[string]context.CancelFunc
}

// NewService creates a new Claude Code service
func NewService() *Service {
	return &Service{
		processes: make(map[string]*exec.Cmd),
		cancels:   make(map[string]context.CancelFunc),
	}
}

// SetContext sets the Wails context for event emission
func (s *Service) SetContext(ctx context.Context) {
	s.ctx = ctx
}

// SendMessage sends a message to Claude Code and streams the response
// sessionID is used to route events back to the correct frontend session
func (s *Service) SendMessage(sessionID, message, workDir string, envVars map[string]string) error {
	s.mu.Lock()
	// Cancel any existing process for this session
	if cancel, ok := s.cancels[sessionID]; ok {
		cancel()
	}

	procCtx, cancel := context.WithCancel(s.ctx)
	s.cancels[sessionID] = cancel
	s.mu.Unlock()

	go func() {
		defer func() {
			s.mu.Lock()
			delete(s.processes, sessionID)
			delete(s.cancels, sessionID)
			s.mu.Unlock()
			// Emit stream-end event
			runtime.EventsEmit(s.ctx, fmt.Sprintf("claude:stream-end:%s", sessionID), nil)
		}()

		args := []string{
			"--output-format", "stream-json",
			"--print", message,
		}

		cmd := exec.CommandContext(procCtx, "claude", args...)
		cmd.Dir = workDir

		// Set environment variables
		cmd.Env = buildEnv(envVars)

		stdout, err := cmd.StdoutPipe()
		if err != nil {
			runtime.EventsEmit(s.ctx, fmt.Sprintf("claude:error:%s", sessionID), err.Error())
			return
		}

		if err := cmd.Start(); err != nil {
			runtime.EventsEmit(s.ctx, fmt.Sprintf("claude:error:%s", sessionID), err.Error())
			return
		}

		s.mu.Lock()
		s.processes[sessionID] = cmd
		s.mu.Unlock()

		// Stream stdout line by line
		scanner := bufio.NewScanner(stdout)
		for scanner.Scan() {
			line := scanner.Text()
			var event StreamEvent
			if err := json.Unmarshal([]byte(line), &event); err == nil {
				runtime.EventsEmit(s.ctx, fmt.Sprintf("claude:stream:%s", sessionID), event)
			}
		}

		_ = cmd.Wait()
	}()

	return nil
}

// StopSession cancels a running Claude process for a session
func (s *Service) StopSession(sessionID string) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if cancel, ok := s.cancels[sessionID]; ok {
		cancel()
	}
}

// StopAll stops all running Claude processes
func (s *Service) StopAll() {
	s.mu.Lock()
	defer s.mu.Unlock()
	for _, cancel := range s.cancels {
		cancel()
	}
}

// buildEnv builds environment variables for the Claude process
func buildEnv(envVars map[string]string) []string {
	env := make([]string, 0, len(envVars))
	for k, v := range envVars {
		env = append(env, fmt.Sprintf("%s=%s", k, v))
	}
	return env
}
