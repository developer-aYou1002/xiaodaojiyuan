// 收集 HTML 里引用的本地脚本与图集，使单文件版和桌面版使用同一份逻辑。
const fs = require('node:fs')
process.chdir(__dirname)
const read = file => fs.readFileSync(file,'utf8')
const images = {}
function pack(dir) {
 for(const f of fs.readdirSync(dir,{withFileTypes:true})) {
  const path = dir+'/'+f.name
  if(f.isDirectory()) pack(path)
  else if(path.endsWith('.png')) images[path.slice(7,-4)]='data:image/png;base64,'+fs.readFileSync(path).toString('base64')
 }
}
pack('assets')
const html=read('index.html')
 .replace('<link rel="stylesheet" href="game.css">',()=>'<style>'+read('game.css').replace('url("assets/sprites.png")','var(--atlas)')+'</style>')
 .replace('<body>',()=>'<body><script>window.artData='+JSON.stringify(images)+';document.documentElement.style.setProperty("--atlas","url("+artData.sprites+")")</script>')
 .replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>'<script>'+read(file)+'</script>')
fs.writeFileSync('小岛纪元-试玩版.html',html)
