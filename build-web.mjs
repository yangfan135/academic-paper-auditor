import fs from 'node:fs'
const files={}
for(const name of ['review.mjs','layout.html','pdf.mjs','pdf.worker.mjs','zip.mjs','pdf-LICENSE.txt','zip-LICENSE.txt']){
 files[name==='layout.html'?'/layout':'/'+name]=fs.readFileSync(name,'utf8')
}
const code=fs.readFileSync('cloud.mjs','utf8').replace('const assets = {};',()=> 'const assets = '+JSON.stringify(files)+';')
fs.mkdirSync('dist/server',{recursive:true})
fs.writeFileSync('dist/server/index.mjs',code)


