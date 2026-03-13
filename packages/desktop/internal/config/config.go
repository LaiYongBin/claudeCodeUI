package config

import (
	"encoding/json"
	"os"
	"path/filepath"
)

// Config holds all application configuration
type Config struct {
	Window WindowConfig `json:"window"`
	Auth   AuthConfig   `json:"auth"`
}

// WindowConfig stores window position and size
type WindowConfig struct {
	Width  int `json:"width"`
	Height int `json:"height"`
	X      int `json:"x"`
	Y      int `json:"y"`
}

// AuthConfig stores authentication settings
type AuthConfig struct {
	BaseURL string `json:"baseUrl,omitempty"`
}

// Default config values
func defaultConfig() *Config {
	return &Config{
		Window: WindowConfig{
			Width:  1200,
			Height: 800,
			X:      0,
			Y:      0,
		},
	}
}

// configPath returns the platform-specific config file path
func configPath() string {
	configDir, err := os.UserConfigDir()
	if err != nil {
		configDir = os.TempDir()
	}
	return filepath.Join(configDir, "claude-code-ui", "config.json")
}

// Load loads config from disk, returning defaults if not found
func Load() *Config {
	cfg := defaultConfig()
	data, err := os.ReadFile(configPath())
	if err != nil {
		return cfg
	}
	_ = json.Unmarshal(data, cfg)
	return cfg
}

// Service provides config operations exposed to frontend
type Service struct {
	cfg *Config
}

// NewService creates a new config service
func NewService(cfg *Config) *Service {
	return &Service{cfg: cfg}
}

// GetConfig returns current config (callable from frontend)
func (s *Service) GetConfig() *Config {
	return s.cfg
}

// SaveWindowState persists current window state
func (s *Service) SaveWindowState() {
	data, err := json.MarshalIndent(s.cfg, "", "  ")
	if err != nil {
		return
	}
	path := configPath()
	_ = os.MkdirAll(filepath.Dir(path), 0755)
	_ = os.WriteFile(path, data, 0644)
}

// UpdateWindowState updates in-memory window state (called from frontend on resize/move)
func (s *Service) UpdateWindowState(width, height, x, y int) {
	s.cfg.Window.Width = width
	s.cfg.Window.Height = height
	s.cfg.Window.X = x
	s.cfg.Window.Y = y
}
