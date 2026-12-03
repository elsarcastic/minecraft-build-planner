import { cockatoo,overgrownSkull,stoneGuardian } from './sculptures.js';

function model(){
  const cells={};
  return {cells,put(x,y,z,id){cells[[x,y,z]]=id;}};
}

function house(){
  const {cells,put}=model();
  for(let x=3;x<=12;x++)for(let z=4;z<=12;z++){
    const edge=x===3||x===12||z===4||z===12;
    put(x,0,z,edge?'stone_bricks':'oak_planks');
    if(x<4||x>11||z<5||z>11)continue;
    const side=x===4||x===11, end=z===5||z===11;
    if(!side&&!end)continue;
    for(let y=1;y<=3;y++){
      if(z===11&&(x===7||x===8)&&y<3)continue;
      const window=(end&&(x===6||x===9))||(side&&(z===7||z===9));
      put(x,y,z,side&&end?'spruce_log':window&&y===2?'glass':'oak_planks');
    }
  }
  for(let x=3;x<=12;x++){
    const rise=Math.min(x-3,12-x);
    for(let z=4;z<=12;z++)put(x,4+rise,z,'bricks');
    for(let y=4;y<4+rise;y++)for(const z of [5,11])put(x,y,z,'spruce_planks');
  }
  for(const [x,z] of [[2,3],[13,3],[2,12],[13,12]]){
    put(x,0,z,'grass_block');put(x,1,z,'oak_leaves');
  }
  for(let x=7;x<=8;x++)for(let z=13;z<=15;z++)put(x,0,z,'cobblestone');
  return cells;
}

function ant(){
  const {cells,put}=model();
  const red='red_concrete', dark='red_nether_bricks', highlight='redstone_block';
  function oval(cx,cy,cz,rx,ry,rz){
    for(let x=cx-rx;x<=cx+rx;x++)for(let y=cy-ry;y<=cy+ry;y++)for(let z=cz-rz;z<=cz+rz;z++){
      if(((x-cx)/rx)**2+((y-cy)/ry)**2+((z-cz)/rz)**2>1.05)continue;
      const id=y<cy-1?dark:y>=cy+2&&x<=cx&&z>=cz-2&&z<=cz+1?highlight:red;
      put(x,y,z,id);
    }
  }
  function path(points,id){
    let current=[...points[0]];
    put(...current,id);
    for(const goal of points.slice(1)){
      const start=[...current],steps=Math.max(...goal.map((n,i)=>Math.abs(n-start[i])));
      for(let step=1;step<=steps;step++)for(const axis of [1,0,2]){
        const next=Math.round(start[axis]+(goal[axis]-start[axis])*step/steps);
        if(next===current[axis])continue;
        current[axis]=next;put(...current,id);
      }
    }
  }
  oval(15,9,8,3,3,3);
  oval(15,9,14,3,3,4);
  oval(15,9,23,4,4,6);
  path([[15,9,10],[15,9,12]],dark);
  path([[15,9,17],[15,9,19]],dark);
  const legs=[
    [[2,9,12],[5,12,10],[8,13,8],[11,9,6],[12,4,4],[13,1,3]],
    [[2,9,14],[6,13,14],[9,14,15],[11,10,16],[12,5,17],[13,1,18]],
    [[2,9,16],[5,12,18],[8,13,22],[10,10,25],[11,5,28],[12,1,30]]
  ];
  for(const side of [-1,1]){
    const mirror=points=>points.map(([x,y,z])=>[15+side*x,y,z]);
    for(const leg of legs)path(mirror(leg),red);
    path(mirror([[1,11,7],[2,14,6],[4,16,5],[5,16,3],[5,15,2]]),red);
    for(const [y,z] of [[9,6],[10,7],[9,7]])put(15+side*3,y,z,'black_concrete');
    put(15+side*3,10,6,'blackstone');
    path(mirror([[1,8,6],[2,8,5],[3,8,5]]),dark);
  }
  return cells;
}

export const examples={
  house:{name:'Casa',description:'Cabana de carvalho com telhado de tijolos.',chunks:1,baseGrass:true,build:house},
  ant:{name:'Formiga vermelha',description:'Escultura com seis pernas articuladas e antenas dobradas.',chunks:2,baseGrass:false,build:ant},
  cockatoo:{name:'Cacatua',description:'Ave branca com crista amarela, bico preto e poleiro.',chunks:2,previousRevisions:[2],baseGrass:false,build:cockatoo},
  skull:{name:'Caveira da selva',description:'Caveira de pedra com órbitas fundas, dentes e vegetação.',chunks:3,revision:3,previousRevisions:[2,1],angle:.18,baseGrass:false,build:overgrownSkull},
  guardian:{name:'Guerreiro de pedra',description:'Guardião com armadura musgosa, espada, escudo e pedestal.',chunks:3,revision:3,previousRevisions:[2,1],angle:.43,baseGrass:false,build:stoneGuardian}
};

export function drawExample(canvas,cells,blocks,angle=Math.PI/4){
  const ctx=canvas.getContext('2d');
  const c=Math.cos(angle),s=Math.sin(angle);
  const depth=(x,z)=>x*s+z*c;
  const raw=(x,y,z)=>[x*c-z*s,depth(x,z)*.34-y*.94];
  const positions=Object.entries(cells).map(([key,id])=>[key.split(',').map(Number),id]);
  const low=[Infinity,Infinity],high=[-Infinity,-Infinity];
  for(const [[x,y,z]] of positions){
    for(const a of [0,1])for(const b of [0,1])for(const c of [0,1]){
      const point=raw(x+a,y+b,z+c);
      for(let i=0;i<2;i++){low[i]=Math.min(low[i],point[i]);high[i]=Math.max(high[i],point[i]);}
    }
  }
  const w=canvas.width,h=canvas.height;
  const scale=Math.min((w-28)/(high[0]-low[0]),(h-26)/(high[1]-low[1]));
  const project=point=>point.map((n,i)=>n*scale+([w,h][i]-(low[i]+high[i])*scale)/2);
  ctx.clearRect(0,0,w,h);
  positions.sort(([[ax,ay,az]],[[bx,by,bz]])=>depth(ax,az)+ay*.36-depth(bx,bz)-by*.36);
  const faces=[
    [[0,0,1],[[0,0,1],[1,0,1],[1,1,1],[0,1,1]],.74],
    [[1,0,0],[[1,0,0],[1,0,1],[1,1,1],[1,1,0]],.87],
    [[0,1,0],[[0,1,0],[1,1,0],[1,1,1],[0,1,1]],1.15]
  ];
  for(const [[x,y,z],id] of positions){
    for(const [[dx,dy,dz],vertices,shade] of faces){
      if(cells[[x+dx,y+dy,z+dz]])continue;
      const color=blocks[id].color.slice(1).match(/../g).map(value=>Math.min(255,Math.round(parseInt(value,16)*shade)));
      ctx.fillStyle='rgb('+color.join(',')+')';ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=.6;
      ctx.beginPath();
      vertices.forEach(([a,b,c],index)=>{const p=project(raw(x+a,y+b,z+c));if(index)ctx.lineTo(...p);else ctx.moveTo(...p);});
      ctx.closePath();ctx.fill();ctx.stroke();
    }
  }
}
