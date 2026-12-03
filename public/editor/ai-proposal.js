export const limit=24000;

export function makeProposal(raw,{width,depth,maxY,catalog,getBlock}){
  if(!raw||typeof raw.message!=='string'||!Array.isArray(raw.operations)||raw.operations.length>1800)
    throw new Error('A IA retornou uma proposta inválida.');
  const edits=new Map();
  let volume=0;
  const bounds=[width-1,maxY,depth-1];
  const valid=point=>Array.isArray(point)&&point.length===3&&point.every((n,i)=>Number.isInteger(n)&&n>=0&&n<=bounds[i]);
  for(const operation of raw.operations){
    if(!operation||!valid(operation.from)||!valid(operation.to)||
      (operation.block!=='air'&&!Object.hasOwn(catalog,operation.block)))
      throw new Error('A proposta contém coordenadas fora da área ou blocos desconhecidos.');
    const start=operation.from.map((n,i)=>Math.min(n,operation.to[i]));
    const end=operation.from.map((n,i)=>Math.max(n,operation.to[i]));
    volume+=end.reduce((size,n,i)=>size*(n-start[i]+1),1);
    if(volume>limit)throw new Error('A proposta é grande demais. Peça à IA para dividir a construção em etapas.');
    for(let x=start[0];x<=end[0];x++)for(let y=start[1];y<=end[1];y++)for(let z=start[2];z<=end[2];z++){
      edits.set([x,y,z].join(','),operation.block==='air'?null:operation.block);
    }
  }
  for(const [key,id] of edits){
    if((getBlock(...key.split(',').map(Number))||null)===id)edits.delete(key);
  }
  return {message:raw.message.slice(0,2000),edits};
}
