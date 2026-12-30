import http from 'node:http'
import {readFile} from 'node:fs/promises'
const types={m4a:'audio/mp4',png:'image/png',js:'text/javascript',html:'text/html',css:'text/css'}
http.createServer(async(req,res)=>{
 let path=req.url.split('?')[0].slice(1)||'index.html'
 try{
   if(!/^(art\/score\.m4a|art\/[a-z]+\.png|index\.html|style\.css|journey\.js|world\.js|trail\.js|flight\.js|prelude\.js)$/.test(path)) throw Error()
   const content=await readFile(new URL(path,import.meta.url))
   res.writeHead(200,{'Content-Type':types[path.split('.').pop()]}).end(content)
 }catch{res.writeHead(404).end()}
}).listen(5173,'127.0.0.1',()=>console.log('http://127.0.0.1:5173/'))
