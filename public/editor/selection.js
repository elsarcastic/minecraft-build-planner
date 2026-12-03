import { rotateBlock } from "./block-shapes.js";
export function region(a,b){
  return {min:a.map((n,i)=>Math.min(n,b[i])),max:a.map((n,i)=>Math.max(n,b[i]))};
}

export function collectRegion(bounds,entries){
  const {min,max}=bounds;
  const result=[];
  for(const [key,id] of entries){
    const point=key.split(',').map(Number);
    if(point.every((n,i)=>n>=min[i]&&n<=max[i]))
      result.push([...point.map((n,i)=>n-min[i]),id]);
  }
  return result;
}

export function transferBlocks(blocks,origin,source,limits,getBlock,sourceBlocks=blocks){
  const moved=new Set(source?sourceBlocks.map(row=>source.map((n,i)=>n+row[i]).join(',')):[]);
  const changes=new Map([...moved].map(key=>[key,null]));
  for(const row of blocks){
    const point=origin.map((n,i)=>n+row[i]);
    if(!point.every((n,i)=>Number.isInteger(n)&&n>=0&&n<limits[i]))
      throw new Error('O destino fica fora do terreno ou do limite de altura.');
    const key=point.join(',');
    if(!moved.has(key)&&getBlock(...point))
      throw new Error('Já existem blocos no destino. Escolha outra posição.');
    changes.set(key,row[3]);
  }
  return changes;
}

export function rotateRows(rows,turns){
  let result=rows;
  let farX=0,farZ=0;
  for(const [x,,z] of rows){farX=Math.max(farX,x);farZ=Math.max(farZ,z);}
  for(let turn=0;turn<turns;turn++){
    result=result.map(([x,y,z,id])=>[farZ-z,y,x,rotateBlock(id,1)]);
    [farX,farZ]=[farZ,farX];
  }
  return result;
}
