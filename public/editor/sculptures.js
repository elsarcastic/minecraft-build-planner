function sculpt(draw){
  const cells={};
  const paint=(x,y,z,material)=>{
    const id=typeof material==='function'?material(x,y,z):material;
    if(id)cells[[x,y,z]]=id;
    else delete cells[[x,y,z]];
  };
  const box=(x0,y0,z0,x1,y1,z1,material)=>{
    for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++)paint(x,y,z,material);
  };
  const oval=(cx,cy,cz,rx,ry,rz,material)=>{
    for(let x=Math.ceil(cx-rx);x<=cx+rx;x++)for(let y=Math.ceil(cy-ry);y<=cy+ry;y++)
      for(let z=Math.ceil(cz-rz);z<=cz+rz;z++){
        if(((x-cx)/rx)**2+((y-cy)/ry)**2+((z-cz)/rz)**2<=1.02)paint(x,y,z,material);
      }
  };
  const profile=(cx,rows,material)=>{
    for(let i=1;i<rows.length;i++){
      const [a,az,axr,azr]=rows[i-1],[b,bz,bxr,bzr]=rows[i];
      for(let y=a;y<=(i===rows.length-1?b:b-1);y++){
        const t=(y-a)/(b-a);
        oval(cx,y,az+(bz-az)*t,axr+(bxr-axr)*t,.1,azr+(bzr-azr)*t,material);
      }
    }
  };
  draw({cells,paint,box,oval,profile});
  return cells;
}

export function cockatoo(){
  return sculpt(({box,oval})=>{
    const white='quartz_block', shade='calcite', pale='white_wool';
    const gold='yellow_concrete', amber='orange_concrete', wood='sandstone';
    box(13,0,12,18,1,20,wood);
    box(14,2,14,17,8,17,wood);box(13,7,13,18,9,18,'oak_log');
    for(const x of [13,16]){
      box(x,9,15,x+1,10,19,'black_concrete');
      box(x,8,19,x+1,9,19,'blackstone');
    }
    for(let x=13;x<=17;x++)for(let y=5;y<=17;y++){
      const z=9+Math.floor((y-5)/4);
      box(x,y,z,x,y,z+2,x===13||x===17?shade:white);
    }
    oval(15,17,14,5,8,5,(x,y,z)=>z<13||y<15?shade:white);
    for(const x of [11,19]){
      oval(x,17,13,2,6,4,pale);
      for(let i=0;i<3;i++)oval(x,13+i*2,11+i,2,3,2,i%2?shade:white);
    }
    oval(15,23,17,4,6,4,white);
    oval(15,28,20,4,4,4,(x,y)=>y<27?shade:white);
    oval(15,27,24,2,2,3,'black_concrete');
    box(14,25,25,16,26,26,'blackstone');
    box(15,24,25,16,25,25,'black_concrete');
    for(const x of [11,19]){
      box(x,28,21,x,29,22,'black_concrete');
      box(x,29,22,x,29,22,'gray_concrete');
    }
    for(let i=0;i<4;i++){
      const tip=35+i, z=17+i*2;
      for(let y=30;y<=tip;y++){
        const swept=z-Math.floor((y-30)/3);
        box(14+(i%2),y,swept,16,y,swept+1,y===tip?amber:gold);
      }
    }
    box(13,31,19,14,33,20,gold);
  });
}

export function overgrownSkull(){
  return sculpt(({cells,paint,box,oval,profile})=>{
    const ivory='calcite',bone='smooth_sandstone',sand='sandstone',brown='tuff',dark='deepslate';
    const moss='moss_block',leaves='oak_leaves',lime='green_wool';
    const grain=(x,y,z)=>((Math.floor(x/3)*41+Math.floor(y/3)*17+Math.floor(z/3)*29)%17);
    const surface=(x,y,z)=>grain(x,y,z)<3?sand:grain(x,y,z)<6?bone:ivory;
    profile(23,[[22,21,13,9],[30,20,18,13],[40,19,19,14],[49,18,17,13],[56,17,11,9],[58,17,5,5]],surface);
    oval(23,43,31,12,12,5,surface);
    for(const x of [13,33]){
      oval(x,29,28,9,6,8,surface);
      oval(x,41,29,9,4,7,surface);
      oval(x,35,29,8,6,6,dark);
      oval(x,35,34,7,5,9,null);
      oval(x,35,29,6,4,2,null);
      oval(x,35,26,6,4,2,(a,b,c)=>grain(a,b,c)<5?brown:dark);
      oval(x,30,32,7,3,5,surface);
    }
    oval(23,25,32,10,7,5,surface);
    for(let y=26;y<=40;y++){
      const spread=y<32?4:y<36?2:1;
      box(23-spread,y,30,23+spread,y,38,null);
    }
    box(23,27,31,23,30,32,sand);
    for(const x of [9,35]){
      oval(x,15,23,4,11,6,surface);
      oval(x,9,26,4,5,6,surface);
    }
    oval(23,7,28,15,6,7,surface);
    oval(23,21,29,13,4,7,surface);
    for(let i=0;i<8;i++){
      const x=13+i*3,z=35-Math.floor(Math.abs(3.5-i)/2);
      box(x,16+i%2,z,x+1,21,z+1,i%3===0?bone:'quartz_block');
      box(x,10,z-1,x+1,13-i%2,z,i%3===1?bone:'quartz_block');
    }
    for(const x of [13,33]){
      oval(x,35,34,6.5,4.4,8,null);
      oval(x,35,26,5.5,3.5,1.5,dark);
    }
    const patches=[[9,48,24,8],[34,49,21,7],[6,34,24,6],[40,32,21,6],
      [12,18,20,6],[36,12,22,6],[21,56,19,5],[3,27,24,4]];
    const nearby=(x,y,z)=>patches.some(([a,b,c,r])=>(x-a)**2+(y-b)**2+(z-c)**2<r*r);
    for(const key of Object.keys(cells)){
      const [x,y,z]=key.split(',').map(Number);
      if(!nearby(x,y,z)||z>33)continue;
      if(!cells[[x,y+1,z]]||!cells[[x,y,z+1]]||!cells[[x+1,y,z]]||!cells[[x-1,y,z]]){
        paint(x,y,z,grain(x,y,z)<6?'mossy_cobblestone':moss);
        if(!cells[[x,y,z+1]]&&grain(x,y,z)>10)paint(x,y,z+1,grain(x,y,z)>13?leaves:lime);
      }
    }
    for(const [x,y,z,length] of [[7,43,30,9],[37,41,29,10],[10,29,34,7],[33,23,33,6],[14,51,29,7]]){
      for(let i=0;i<length;i++)paint(x+(i%4===3?1:0),y-i,z-(i%5===4?1:0),i%3===0?moss:leaves);
    }
    for(const [x,y,z] of [[6,40,25],[39,20,23],[38,13,28]]){
      oval(x,y,z,4,1,3,'spruce_planks');
      oval(x+1,y+1,z,3,1,2,'oak_planks');
    }
  });
}

export function stoneGuardian(){
  return sculpt(({box,oval,profile})=>{
    const stone='stone_bricks',moss='mossy_stone_bricks',dark='deepslate_bricks';
    const band='chiseled_stone_bricks',edge='polished_andesite',iron='smooth_stone',leather='brown_wool';
    const armor=(x,y,z)=>(Math.floor(x/3)*7+Math.floor(y/2)*11+Math.floor(z/3)*13)%19<4?moss:stone;
    box(4,0,6,43,2,41,stone);
    box(5,3,7,42,3,40,band);box(6,4,8,41,5,39,dark);
    box(5,6,7,42,6,40,band);box(4,7,6,43,8,41,armor);
    box(6,9,8,41,9,39,edge);
    for(const x of [14,31]){
      profile(x,[[10,27,4,6],[13,26,4,6],[17,24,3,4],[22,23,4,4],[27,24,4,5]],dark);
      box(x-4,10,24,x+4,13,32,armor);
      box(x-4,14,25,x+4,16,28,moss);
      box(x-4,20,25,x+4,23,28,armor);
      box(x-2,21,29,x+2,22,29,band);
    }
    profile(23,[[25,23,9,5],[28,23,10,6],[34,22,11,6],[40,22,12,6],[44,21,8,5]],dark);
    oval(23,37,26,10,6,4,armor);
    box(16,34,29,30,35,30,band);box(17,32,28,29,33,29,armor);
    box(12,27,18,34,29,29,leather);
    box(21,27,30,25,29,31,'red_concrete');box(22,28,32,24,28,32,'gold_block');
    for(const x of [18,22,26]){
      box(x,21+(x===22?0:2),28,x+2,26,29,'orange_wool');
      box(x,25,30,x+2,26,30,'spruce_planks');
    }
    profile(23,[[41,22,7,5],[44,23,8,6],[48,23,9,6],[51,22,10,7],[55,21,10,8]],armor);
    box(14,48,28,32,50,29,dark);
    box(15,50,29,31,51,30,band);
    box(17,46,29,29,47,30,moss);
    box(21,46,30,25,49,32,armor);
    box(18,44,28,28,45,29,stone);
    box(11,52,15,35,54,31,armor);
    box(9,54,15,37,55,31,moss);
    box(12,56,15,34,57,28,armor);
    for(const x of [11,34]){box(x,50,17,x+1,53,21,dark);box(x-1,52,19,x+2,53,23,moss);}
    for(const x of [9,37]){
      oval(x,40,23,6,4,6,armor);
      box(x-4,40,27,x+4,41,29,band);
      oval(x,34,22,4,6,4,dark);
      oval(x,30,27,4,4,5,armor);
    }
    box(6,26,29,8,34,31,'spruce_planks');
    box(3,34,28,11,35,32,band);
    for(let y=36;y<=53;y++){
      const x=y<44?7:y<50?6:5;
      box(x-1,y,29,x+1,y,31,iron);
      box(x,y,32,x,y,32,stone);
    }
    box(5,54,30,6,55,31,iron);box(5,56,30,5,56,30,edge);
    for(let y=19;y<=39;y++){
      const half=y<24?Math.min(7,y-18):y>36?6:7;
      box(37-half,y,28,37+half,y,29,armor);
      if(half>1)box(38-half,y,30,36+half,y,30,y%4===0?band:edge);
    }
    oval(37,30,31,5,5,1,band);
    oval(37,30,32,3,3,1,dark);
    oval(37,30,33,2,2,1,'iron_block');
    box(2,35,29,4,36,31,moss);box(10,35,29,12,36,31,moss);
  });
}
