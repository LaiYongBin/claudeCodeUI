package app

import (
	"context"

	"claude-code-ui-desktop/internal/claude"
	"claude-code-ui-desktop/internal/config"
	"claude-code-ui-desktop/internal/platform"
)

// App struct - main application
type App struct {
	ctx           context.Context
	cfg           *config.Config
	ClaudeService *claude.Service
	FileService   *platform.FileService
	ConfigService *config.Service
}

// NewApp creates a new App application struct
func NewApp(cfg *config.Config) *App {
	return &App{
		cfg:           cfg,
		ClaudeService: claude.NewService(),
		FileService:   platform.NewFileService(),
		ConfigService: config.NewService(cfg),
	}
}

// Startup is called when the app starts
func (a *App) Startup(ctx context.Context) {
	a.ctx = ctx
	a.ClaudeService.SetContext(ctx)
	a.FileService.SetContext(ctx)
}

// Shutdown is called at application termination
func (a *App) Shutdown(ctx context.Context) {
	// Save window state
	a.ConfigService.SaveWindowState()
	// Stop all running Claude processes
	a.ClaudeService.StopAll()
}

// GetContext returns the application context (used for menu event emission)
func (a *App) GetContext() context.Context {
	return a.ctx
}
