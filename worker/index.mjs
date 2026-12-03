export default {async fetch(request){
  const path=new URL(request.url).pathname;
  if(path==='/api/build-ai'&&request.method==='POST')return generate(request);
  if(request.method!=='GET'&&request.method!=='HEAD')return new Response(null,{status:405});
  const asset=Object.hasOwn(assets,path)?assets[path]:null;
  if(!asset)return new Response('Página não encontrada.',{status:404});
  const [type,base64]=asset;
  return new Response(request.method==='HEAD'?null:Uint8Array.from(atob(base64),char=>char.charCodeAt(0)),
    {headers:{'Content-Type':type,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'}});
}};
