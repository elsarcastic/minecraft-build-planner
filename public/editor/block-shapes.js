export const directions=[[0,-1],[1,0],[0,1],[-1,0]];
export const directionNames=['north','east','south','west'];
export const baseBlock=id=>id.replace(/~[123]$/,'');
export const facing=id=>Number(id.split('~')[1]||0);
export function rotateBlock(id,turns){
  const base=baseBlock(id);
  if(!base.endsWith('_stairs'))return id;
  const next=(facing(id)+turns+4)%4;
  return next?base+'~'+next:base;
}
export function fenceConnects(id,neighbor){
  if(!neighbor)return false;
  if(neighbor.endsWith('_fence'))return (id==='nether_brick_fence')===(neighbor==='nether_brick_fence');
  return !/(_stairs(?:~[123])?|_slab|_pane|_leaves|_glass|_tulip)$/.test(neighbor)&&
    !['glass','water','lava','short_grass','fern','dead_bush','poppy','dandelion','blue_orchid','allium',
      'azure_bluet','oxeye_daisy','cornflower','lily_of_the_valley'].includes(neighbor);
}
export function pieces(id,getNeighbor){
  if(id.endsWith('_slab'))return [{dy:-.25,sy:.5}];
  if(baseBlock(id).endsWith('_stairs')){
    const [x,z]=directions[facing(id)];
    return [{dy:-.25,sy:.5},{dx:x*.25,dy:.25,dz:z*.25,sx:x?.5:1,sy:.5,sz:z?.5:1}];
  }
  if(id.endsWith('_fence')){
    return [{sx:.25,sz:.25},...directions.filter(([x,z])=>fenceConnects(id,getNeighbor(x,z))).flatMap(([x,z])=>
      [-.21,.16].map(dy=>({dx:x*.3125,dy,dz:z*.3125,sx:x?.375:.125,sy:.1875,sz:z?.375:.125})))];
  }
  return [{}];
}
