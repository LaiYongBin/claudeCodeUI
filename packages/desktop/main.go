package main

import (
	"embed"
	"log"

	"github.com/wailsapp/wails/v2"
	"github.com/wailsapp/wails/v2/pkg/menu"
	"github.com/wailsapp/wails/v2/pkg/menu/keys"
	"github.com/wailsapp/wails/v2/pkg/options"
	"github.com/wailsapp/wails/v2/pkg/options/assetserver"
	"github.com/wailsapp/wails/v2/pkg/options/mac"
	"github.com/wailsapp/wails/v2/pkg/options/windows"
	"github.com/wailsapp/wails/v2/pkg/runtime"

	"claude-code-ui-desktop/app"
	"claude-code-ui-desktop/internal/config"
)

//go:embed all:frontend/dist
var assets embed.FS

func main() {
	// Load app config (window size/position, etc.)
	cfg := config.Load()

	// Create the application
	application := app.NewApp(cfg)

	// Build macOS native menu bar
	appMenu := menu.NewMenu()

	// File menu
	fileMenu := appMenu.AddSubmenu("文件")
	fileMenu.AddText("新建会话", keys.CmdOrCtrl("n"), func(_ *menu.CallbackData) {
		runtime.EventsEmit(application.GetContext(), "menu:new-session")
	})
	fileMenu.AddSeparator()
	fileMenu.AddText("退出", keys.CmdOrCtrl("q"), func(_ *menu.CallbackData) {
		runtime.Quit(application.GetContext())
	})

	// Edit menu
	editMenu := appMenu.AddSubmenu("编辑")
	editMenu.AddText("撤销", keys.CmdOrCtrl("z"), nil)
	editMenu.AddText("重做", keys.Combo("z", keys.CmdOrCtrlKey, keys.ShiftKey), nil)
	editMenu.AddSeparator()
	editMenu.AddText("剪切", keys.CmdOrCtrl("x"), nil)
	editMenu.AddText("复制", keys.CmdOrCtrl("c"), nil)
	editMenu.AddText("粘贴", keys.CmdOrCtrl("v"), nil)
	editMenu.AddText("全选", keys.CmdOrCtrl("a"), nil)

	// View menu
	viewMenu := appMenu.AddSubmenu("视图")
	viewMenu.AddText("全局搜索", keys.CmdOrCtrl("k"), func(_ *menu.CallbackData) {
		runtime.EventsEmit(application.GetContext(), "menu:global-search")
	})
	viewMenu.AddSeparator()
	viewMenu.AddText("设置", keys.CmdOrCtrl(","), func(_ *menu.CallbackData) {
		runtime.EventsEmit(application.GetContext(), "menu:open-settings")
	})

	// Help menu
	helpMenu := appMenu.AddSubmenu("帮助")
	helpMenu.AddText("关于 Claude Code UI", keys.Key(""), func(_ *menu.CallbackData) {
		runtime.EventsEmit(application.GetContext(), "menu:about")
	})

	// Create application with options
	err := wails.Run(&options.App{
		Title:  "Claude Code UI",
		Width:  cfg.Window.Width,
		Height: cfg.Window.Height,
		AssetServer: &assetserver.Options{
			Assets: assets,
		},
		BackgroundColour: &options.RGBA{R: 18, G: 18, B: 24, A: 1},
		OnStartup:        application.Startup,
		OnShutdown:       application.Shutdown,
		Bind: []interface{}{
			application,
			application.ClaudeService,
			application.FileService,
			application.ConfigService,
		},
		Menu: appMenu,
		Mac: &mac.Options{
			TitleBar: mac.TitleBarHiddenInset(),
			About: &mac.AboutInfo{
				Title:   "Claude Code UI",
				Message: "A modern GUI for Claude Code.\nPersonal use only.",
			},
		},
		Windows: &windows.Options{
			WebviewIsTransparent:              false,
			WindowIsTranslucent:               false,
			DisableWindowIcon:                 false,
			IsZoomControlEnabled:              false,
			DisableFramelessWindowDecorations: false,
		},
		MinWidth:  800,
		MinHeight: 600,
	})

	if err != nil {
		log.Fatal(err)
	}
}

