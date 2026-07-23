import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
const root = process.cwd(); const port = 4174;
const types={".html":"text/html",".css":"text/css",".js":"text/javascript",".mjs":"text/javascript",".svg":"image/svg+xml",".webp":"image/webp",".png":"image/png",".jpg":"image/jpeg",".jpeg":"image/jpeg",".mp4":"video/mp4",".ico":"image/x-icon",".json":"application/json"};
createServer(async (req,res)=>{ try{ let p=decodeURIComponent(req.url.split("?")[0]); if(p==="/")p="/index.html"; const file=normalize(join(root,p)); if(!file.startsWith(root)){res.writeHead(403);return res.end("no");} const data=await readFile(file); res.writeHead(200,{"Content-Type":types[extname(file)]||"application/octet-stream"}); res.end(data);}catch{res.writeHead(404);res.end("not found");} }).listen(port,()=>console.log("VANTA on http://localhost:"+port));
