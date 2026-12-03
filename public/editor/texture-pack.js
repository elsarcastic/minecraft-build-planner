import { unzip } from './vendor/fflate.js';

const javaPrefix='assets/minecraft/textures/block/';
const bedrockPrefix='resource_pack/textures/blocks/';
function textureKey(path){
  if(!path.endsWith('.png'))return '';
  if(path.startsWith(javaPrefix))return path.slice(javaPrefix.length,-4);
  if(path.startsWith(bedrockPrefix))return 'bedrock:'+path.slice(bedrockPrefix.length,-4);
  return '';
}
const maxArchive=180*1024*1024;
const maxTexture=4*1024*1024;

export function readArchive(bytes,names){
  return new Promise((resolve,reject)=>{
    unzip(bytes,{filter:entry=>{
      const name=textureKey(entry.name);
      return names.has(name)&&entry.originalSize<=maxTexture;
    }},(error,files)=>error?reject(error):resolve(files));
  });
}

export async function loadPack(file,names){
  if(file.size>maxArchive)throw new Error('O arquivo excede 180 MB.');
  const files=await readArchive(new Uint8Array(await file.arrayBuffer()),names);
  const images={};
  for(const [path,bytes] of Object.entries(files)){
    const name=textureKey(path);
    images[name]=new Blob([bytes],{type:'image/png'});
  }
  const pack={name:file.name,images};
  const textures=await decodePack(pack);
  if(!textures.size)throw new Error('Nenhuma textura compatível encontrada. Selecione um .jar do Minecraft Java ou um pacote de recursos Java ou Bedrock em .zip.');
  return {pack,textures};
}

export async function decodePack(pack){
  const textures=new Map();
  for(const [name,image] of Object.entries(pack?.images??{})){
    try{
      const bitmap=await createImageBitmap(image);
      try{
        if(bitmap.width>512||bitmap.height>8192)continue;
        const canvas=document.createElement('canvas');
        const size=Math.min(bitmap.width,bitmap.height);
        canvas.width=canvas.height=size;
        canvas.getContext('2d').drawImage(bitmap,0,0,size,size,0,0,size,size);
        textures.set(name,{canvas,url:'url('+canvas.toDataURL()+')'});
      }finally{bitmap.close();}
    }catch{/* A damaged PNG does not invalidate the rest of the pack. */}
  }
  return textures;
}

function openStore(){
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open('chunk-planta-textures',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('packs');
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
  });
}

export async function storedPack(pack){
  const database=await openStore();
  try{
    return await new Promise((resolve,reject)=>{
      const read=pack===undefined;
      const transaction=database.transaction('packs',read?'readonly':'readwrite');
      const store=transaction.objectStore('packs');
      const request=read?store.get('active'):pack===null?store.delete('active'):store.put(pack,'active');
      transaction.oncomplete=()=>resolve(request.result);
      transaction.onabort=()=>reject(transaction.error);
      transaction.onerror=()=>reject(transaction.error);
    });
  }finally{database.close();}
}
