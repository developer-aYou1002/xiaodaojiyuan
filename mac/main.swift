import AppKit
import WebKit

let testing = CommandLine.arguments.contains("--verify")
let app = NSApplication.shared
app.setActivationPolicy(testing ? .accessory : .regular)
let configuration = WKWebViewConfiguration()
if testing { configuration.websiteDataStore = .nonPersistent() }
let web = WKWebView(frame: .zero, configuration: configuration)
let window = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 1200, height: 675),
                      styleMask: [.titled, .resizable, .closable, .miniaturizable],
                      backing: .buffered, defer: false)

final class Game: NSObject, NSApplicationDelegate, WKNavigationDelegate {
    func applicationDidFinishLaunching(_ notification: Notification) {
        window.title = "小岛纪元"
        window.contentMinSize = NSSize(width: 800, height: 450)
        window.contentAspectRatio = NSSize(width: 16, height: 9)
        window.contentView = web
        window.center()
        window.makeKeyAndOrderFront(nil)
        window.makeFirstResponder(web)
        web.navigationDelegate = self
        let folder = Bundle.main.resourceURL!.appendingPathComponent("game")
        web.loadFileURL(folder.appendingPathComponent("index.html"), allowingReadAccessTo: folder)
        if testing {
            DispatchQueue.main.asyncAfter(deadline: .now() + 40) { exit(2) }
        } else {
            let center = NSWorkspace.shared.notificationCenter
            center.addObserver(self, selector: #selector(sleepGame), name: NSWorkspace.willSleepNotification, object: nil)
            center.addObserver(self, selector: #selector(wakeGame), name: NSWorkspace.didWakeNotification, object: nil)
            app.activate(ignoringOtherApps: true)
        }
    }

    @objc func sleepGame(_ notification: Notification) {
        web.evaluateJavaScript("suspend()")
    }

    @objc func wakeGame(_ notification: Notification) {
        web.evaluateJavaScript("resume()")
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { true }

    func applicationDidResignActive(_ notification: Notification) {
        web.evaluateJavaScript("save();keys.clear()")
    }

    // 临时存储下验证真实的 WebKit 渲染、输入与存档，避免覆盖玩家进度。
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        guard testing else { return }
        DispatchQueue.main.asyncAfter(deadline: .now() + 3) {
            let url = Bundle.main.url(forResource: "verify", withExtension: "js")!
            let check = try! String(contentsOf: url, encoding: .utf8)
            webView.takeSnapshot(with: nil) { shot, _ in
                guard let image = shot, image.size.width > 0,
                      let data = image.tiffRepresentation,
                      let bitmap = NSBitmapImageRep(data: data),
                      let png = bitmap.representation(using: .png, properties: [:]),
                      png.count > 50000 else { exit(3) }
                if let path = ProcessInfo.processInfo.environment["ISLAND_PREVIEW"] {
                    try? png.write(to: URL(fileURLWithPath: path))
                }
                webView.evaluateJavaScript(check) { result, error in
                    print("WebKit 自检", result ?? "未通过", error as Any)
                    exit((result as? String)?.hasPrefix("全程通过") == true ? 0 : 1)
                }
            }
        }
    }
}

let bar = NSMenu()
let menu = NSMenu()
let root = NSMenuItem()
bar.addItem(root)
root.submenu = menu
menu.addItem(withTitle: "隐藏小岛纪元", action: #selector(NSApplication.hide(_:)), keyEquivalent: "h")
menu.addItem(withTitle: "退出小岛纪元", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
app.mainMenu = bar
let delegate = Game()
app.delegate = delegate
app.run()
