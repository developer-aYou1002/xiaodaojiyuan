// 可在 macOS、Linux 或 Windows 主机交叉编译。
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {execFileSync:run}=require('node:child_process')
const root=path.dirname(__dirname)
run(process.execPath,['build.cjs'],{cwd:root})
const temp=path.resolve(root,'../../../work/小岛纪元')
const cwd=fs.mkdtempSync(path.join(fs.existsSync(temp)?temp:os.tmpdir(),'win-'))
const exe=path.join(root,'小岛纪元-Windows-x64.exe')
const go=(...args)=>run('go',args,{cwd,encoding:'utf8'}).trim()
try{
 for(const file of ['go.mod','go.sum','main_windows.go','winres.json'])
  fs.copyFileSync(path.join(__dirname,file),path.join(cwd,file))
 const copy=(src,dest)=>fs.copyFileSync(path.join(root,src),path.join(cwd,dest))
 copy('windows/icon.png','icon.png')
 copy('小岛纪元-试玩版.html','game.html')
 go('mod','download')
 const modules=['github.com/jchv/go-webview2','github.com/jchv/go-winloader','golang.org/x/sys']
 const dirs=go('list','-m','-f','{{.Dir}}',...modules).split(/\r?\n/)
 const notices=[[go('env','GOROOT'),'LICENSE'],[dirs[0],'LICENSE'],[dirs[0],'webviewloader/sdk/LICENSE.txt'],[dirs[1],'LICENSE.md'],[dirs[2],'LICENSE']]
 fs.writeFileSync(path.join(cwd,'notices.txt'),notices.map(([dir,name],i)=>
  ['Go',modules[0],'Microsoft WebView2 SDK',modules[1],modules[2]][i]+'\n'+fs.readFileSync(path.join(dir,name),'utf8')).join('\n\n'))
 go('tool','go-winres','make','--in','winres.json','--arch','amd64')
 const opts={cwd,stdio:'inherit',env:{...process.env,GOOS:'windows',GOARCH:'amd64',CGO_ENABLED:'0'}}
 run('go',['vet','./...'],opts)
 run('go',['build','-trimpath','-ldflags','-s -w -H=windowsgui','-o',exe,'.'],opts)
 const data=fs.readFileSync(exe),pe=data.readUInt32LE(60)
 if(data.readUInt32LE(pe)!==0x4550||data.readUInt16LE(pe+4)!==0x8664||data.readUInt16LE(pe+92)!==2||
    !data.includes(fs.readFileSync(path.join(cwd,'game.html'))))throw Error('Windows 游戏包校验失败')
 console.log(exe)
}finally{fs.rmSync(cwd,{force:true,recursive:true})}
