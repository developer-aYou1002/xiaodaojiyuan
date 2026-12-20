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
            DispatchQueue.main.asyncAfter(deadline: .now() + 20) { exit(2) }
        } else {
            app.activate(ignoringOtherApps: true)
        }
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { true }

    func applicationDidResignActive(_ notification: Notification) {
        web.evaluateJavaScript("save();keys.clear()")
    }

    // 临时存储下验证真实的 WebKit 渲染、输入与存档，避免覆盖玩家进度。
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        guard testing else { return }
        DispatchQueue.main.asyncAfter(deadline: .now() + 3) {
            let check = """
            (()=>{
              if(!pictures.every(i=>i.naturalWidth>0) || time<=0) return false;
              const before=s.x;
              window.dispatchEvent(new KeyboardEvent('keydown',{key:'d'}));
              tick(.05);keys.clear();save();pause();
              return modal.open && s.x>before && load().x===s.x && !!document.querySelector('#rows button')
            })()
            """
            webView.evaluateJavaScript(check) { result, error in
                print("WebKit 自检", result ?? "未通过", error as Any)
                exit((result as? Bool) == true ? 0 : 1)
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
