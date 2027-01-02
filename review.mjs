import {unzipSync} from './zip.mjs'
const $=id=>document.getElementById(id)
const issue=(lines)=>{
 const s=lines.map(x=>x.trim()).filter(Boolean),one=x=>/^[\u3400-\u9fff]$/.test(x)
 if(s.length>=3&&s.every(one))return '逐字换行，请核对列宽或竖排意图'
 if(s.length>=2&&one(s.at(-1))&&s.at(-2).length>1)return '末行仅一个汉字，请核对列宽'
}
function word(data,o){
 let size=0
 const xml=unzipSync(data,{filter:e=>{
  if(e.name!=='word/document.xml')return false
  if(size||e.originalSize>32*1024**2)throw Error()
  size=e.originalSize;return true
 }})['word/document.xml']
 if(!size||xml?.length!==size)throw Error()
 const str=new TextDecoder().decode(xml)
 if(/<!DOCTYPE/i.test(str))throw Error()
 const doc=new DOMParser().parseFromString(str,'application/xml')
 if(doc.documentElement.localName!=='document'||doc.querySelector('parsererror'))throw Error()
 const all=(e,n)=>Array.from(e.getElementsByTagNameNS('*',n)),direct=(e,n)=>Array.from(e.children).filter(v=>v.localName===n)
 const tables=all(doc,'tbl')
 o.facts.push('共 '+tables.length+' 张表。实际分页和自动换行需用同版 PDF 复核。')
 tables.forEach((t,i)=>{
  const rows=direct(t,'tr')
  const on=(r,k)=>{let v=direct(r,'trPr').flatMap(a=>direct(a,k))[0];return v&&!/^(0|false|off)$/i.test(v.getAttributeNS(doc.documentElement.namespaceURI,'val'))}
  if($('config').checked&&rows.length>1)o.info.push('表 '+(i+1)+' · '+(on(rows[0],'tblHeader')?'已设置':'未显式设置')+'重复表头，'+rows.filter(r=>!on(r,'cantSplit')).length+' 行未显式禁止跨页。')
  rows.forEach((r,j)=>direct(r,'tc').forEach((c,k)=>{
   const lines=direct(c,'p').flatMap(p=>all(p,'*').map(x=>x.localName==='t'?x.textContent:['br','cr'].includes(x.localName)?'\n':'').join('').split('\n'))
   let v=issue(lines)
   if(v)o.review.push('表 '+(i+1)+' 第 '+(j+1)+' 行第 '+(k+1)+' 列 · 显式分行 · '+v)
  }))
 })
}
// Detect long, continuous rules. Only evaluate text within bounded cells.
function grids(canvas,items,page,o){
 const w=canvas.width,h=canvas.height,p=canvas.getContext('2d').getImageData(0,0,w,h).data
 const dark=i=>p[4*i]+p[4*i+1]+p[4*i+2]<675
 const bands=[]
 for(let y=0;y<h;y++){
  let a=0
  for(let x=0;x<=w;x++){
   if(x<w&&dark(y*w+x))continue
   if(x-a>w*.18){
    let b=bands.find(b=>Math.abs(b.a-a)<5&&Math.abs(b.x-x)<5)
    if(!b){b={a,x,ys:[]};bands.push(b)}
    if(!(y-b.ys.at(-1)<4))b.ys.push(y)
   }
   a=x+1
  }
 }
 let count=0
 for(const {a,x,ys} of bands){
  if(ys.length<3)continue
  let prev=0
  for(let j=1;j<ys.length;j++){
   const top=ys[j-1],bot=ys[j],xs=[]
   if(bot-top<9)continue
   for(let z=Math.max(0,a-3);z<Math.min(w,x+4);z++){
    let n=0
    for(let y=top;y<bot;y++)if(dark(y*w+z))n++
    if(n>(bot-top)*.83&&!(z-xs.at(-1)<4))xs.push(z)
   }
   if(xs.length<3){prev=0;continue}
   if(!prev){count++;prev=j}
   const row=items.filter(v=>v.y>top&&v.y<bot)
   for(let k=1;k<xs.length;k++){
    const lines=[]
    for(let v of row.filter(t=>t.x>=xs[k-1]-1&&t.x<xs[k]).sort((a,b)=>a.x-b.x)){
     let l=lines.find(t=>Math.abs(t.y-v.y)<4)
     if(!l){l={y:v.y,s:''};lines.push(l)}
     l.s+=v.str
    }
    let msg=issue(lines.sort((a,b)=>a.y-b.y).map(l=>l.s))
    if(msg)o.review.push('第 '+page+' 页 · 表格区域 '+count+' 第 '+(j-prev+1)+' 行第 '+k+' 列 · '+msg)
   }
  }
 }
 return count
}
async function pdf(data,o,limit){
 const lib=await import('./pdf.mjs')
 lib.GlobalWorkerOptions.workerSrc='/pdf.worker.mjs'
 const task=lib.getDocument({data,isEvalSupported:false,useWasm:false,useWorkerFetch:false,enableXfa:false,maxImageSize:16000000})
 try{
  const d=await task.promise,n=d.numPages
  if(n>500)throw Error('pages')
  o.facts.push('物理页数 '+n+' 页'+(limit?'，整份上限 '+limit+' 页':'，未指定整份上限'))
  if(limit&&n>limit)o.bad.push('超出所填上限 '+(n-limit)+' 页')
  let tables=0,refs,app
  for(let i=1;i<=n;i++){
   $('state').textContent='正在检查第 '+i+' / '+n+' 页'
   let page=await d.getPage(i),base=page.getViewport({scale:1}),v=page.getViewport({scale:Math.min(2,1800/Math.max(base.width,base.height))})
   const items=(await page.getTextContent()).items.filter(t=>t.str?.trim()).map(t=>{
    const [x,y]=v.convertToViewportPoint(t.transform[4],t.transform[5]);return {str:t.str.trim(),x,y}
   })
   if(!items.length)o.review.push('第 '+i+' 页无可提取文字，请目检或本地 OCR')
   for(const t of items){
    if(/^(参考文献|references|bibliography)$/i.test(t.str))refs??=i
    if(/^(附录|appendix|appendices|supplementary materials?)(\s*[A-Z0-9一二三四五六七八九十]{1,3})?([：:].*)?$/i.test(t.str))app??=i
   }
   let c=document.createElement('canvas');c.width=Math.ceil(v.width);c.height=Math.ceil(v.height)
   try{
    await page.render({canvasContext:c.getContext('2d',{willReadFrequently:true}),viewport:v}).promise
    tables+=grids(c,items,i,o)
   }catch{o.review.push('第 '+i+' 页表格无法可靠解析，请目检')}
   finally{c.width=0;page.cleanup()}
  }
  o.facts.push('参考文献起始页 '+(refs??'待核实')+' · 附录起始页 '+(app??'待核实')+'（标题推断）','识别到 '+tables+' 个有框线表格区域。未识别区域请目检。')
 }finally{await task.destroy()}
}
let report=''
function show(name,o){
 const section=document.createElement('section')
 function line(tag,s){let v=document.createElement(tag);v.textContent=s;section.append(v);report+=s+'\n'}
 line('h2',name)
 for(let s of o.facts)line('p',s)
 for(let [k,h] of [['bad','确认超限'],['review','需复核'],['info','设置参考']])if(o[k].length){line('strong',h+' · '+o[k].length);for(let v of o[k])line('p',v)}
 if(!o.bad.length&&!o.review.length)line('p','已检查范围内未发现需提示的项目。')
 $('result').append(section);report+='\n'
}
function clear(){
 if($('save').hasAttribute('href'))URL.revokeObjectURL($('save').href)
 $('save').removeAttribute('href')
 $('copy').hidden=true
 $('plain').value=''
 $('copy').open=false
 report='';$('result').replaceChildren();$('save').hidden=true;$('state').textContent='等待检查'}
for(let k of ['files','limit','config'])$(k).oninput=clear
$('reset').onclick=()=>{clear();$('files').value='';$('limit').value='';$('config').checked=false}
$('run').onclick=async()=>{
 clear()
 const fs=Array.from($('files').files),limit=Number($('limit').value)
 if(!fs.length||fs.length>3||!$('limit').checkValidity()){$('state').textContent='请选择 1–3 个文件，上限请留空或填正整数';return}
 const lock=x=>{for(let k of ['run','reset','files','limit','config'])$(k).disabled=x}
 lock(true)
 try{for(let f of fs){
  const o={facts:[],bad:[],review:[],info:[]}
  try{
   if(f.size>40*1024**2)throw Error('size')
   const data=new Uint8Array(await f.arrayBuffer())
   if(/\.docx$/i.test(f.name))word(data,o)
   else if(/\.pdf$/i.test(f.name))await pdf(data,o,limit)
   else throw Error()
  }catch(e){o.review.push(e.message==='size'?'文件超过 40 MB':e.message==='pages'?'超过 500 页': '无法完成解析，请核对文件格式、密码或浏览器版本。未检查部分请目检。')}
  show(f.name,o)
 }}finally{lock(false);$('state').textContent='已处理 '+fs.length+' 个文件';if(report){
  const text='排版检查 v2.3.0\n'+report
  $('plain').value=text
  $('copy').hidden=false
  $('save').href=URL.createObjectURL(new Blob(['\uFEFF'+text],{type:'text/plain;charset=utf-8'}))
  $('save').hidden=false
 }}
}
$('selectAll').onclick=async()=>{
 const field=$('plain')
 field.focus()
 field.select()
 try{
  await navigator.clipboard.writeText(field.value)
  $('state').textContent='已复制报告'
  $('copied').textContent='已复制报告'
 }catch{$('copied').textContent='已选中全文，请按 Ctrl+C 或长按复制'}
}
$('copy').ontoggle=()=>{$('copied').textContent=''}
