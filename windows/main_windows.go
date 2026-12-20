package main

import (
	"bytes"
	_ "embed"
	"errors"
	"net/url"
	"os"
	"path/filepath"

	webview "github.com/jchv/go-webview2"
	"github.com/jchv/go-webview2/webviewloader"
	"golang.org/x/sys/windows"
)

//go:embed game.html
var game []byte

//go:embed notices.txt
var notices []byte

func message(s string) {
	windows.MessageBox(0, windows.StringToUTF16Ptr(s), windows.StringToUTF16Ptr("小岛纪元"), windows.MB_ICONINFORMATION)
}

// 固定本地文件地址和浏览器数据目录，移动或更新 EXE 不改变存档位置。
func install(path string, content []byte) error {
	if b, err := os.ReadFile(path); err == nil && bytes.Equal(content, b) {
		return nil
	}
	tmp := path + ".new"
	if err := os.WriteFile(tmp, content, 0600); err != nil {
		return err
	}
	return os.Rename(tmp, path)
}
func main() {
	lock, err := windows.CreateMutex(nil, false, windows.StringToUTF16Ptr("Local\\Xiaodaojiyuan.Game"))
	if errors.Is(err, windows.ERROR_ALREADY_EXISTS) {
		message("游戏已运行，请切换到已有窗口。")
		return
	}
	if err != nil {
		message(err.Error())
		return
	}
	defer windows.CloseHandle(lock)
	if v, e := webviewloader.GetInstalledVersion(); e != nil || v == "" {
		message("请安装 Microsoft Edge WebView2 运行时后重新打开游戏。\nhttps://developer.microsoft.com/microsoft-edge/webview2/")
		return
	}
	base, err := os.UserCacheDir()
	if err != nil {
		message(err.Error())
		return
	}
	root := filepath.Join(base, "Xiaodaojiyuan")
	profile := filepath.Join(root, "Profile")
	if err = os.MkdirAll(profile, 0700); err != nil {
		message(err.Error())
		return
	}
	path := filepath.Join(root, "game.html")
	if err = install(path, game); err != nil {
		message(err.Error())
		return
	}
	if err = install(filepath.Join(root, "ThirdPartyNotices.txt"), notices); err != nil {
		message(err.Error())
		return
	}
	w := webview.NewWithOptions(webview.WebViewOptions{DataPath: profile, AutoFocus: true,
		WindowOptions: webview.WindowOptions{Title: "小岛纪元", Width: 1200, Height: 710, Center: true, IconId: 1}})
	if w == nil {
		message("游戏窗口创建失败，请检查 WebView2 运行时。")
		return
	}
	defer w.Destroy()
	w.SetSize(800, 450, webview.HintMin)
	page := url.URL{Scheme: "file", Path: "/" + filepath.ToSlash(path)}
	w.Navigate(page.String())
	w.Run()
}
