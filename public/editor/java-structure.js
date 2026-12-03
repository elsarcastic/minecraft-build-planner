import { baseBlock, facing, directions, directionNames, fenceConnects } from './block-shapes.js';
import { gzipSync } from './vendor/fflate.js';

const DATA_VERSION=4325; // Java Edition 1.21.5 block registry.
const END=0, INT=3, STRING=8, LIST=9, COMPOUND=10;
const encoder=new TextEncoder();

class NbtWriter {
  bytes=new Uint8Array(4096);
  view=new DataView(this.bytes.buffer);
  offset=0;

  reserve(length){
    if(this.offset+length<=this.bytes.length)return;
    const expanded=new Uint8Array(Math.max(this.bytes.length*2,this.offset+length));
    expanded.set(this.bytes);
    this.bytes=expanded;this.view=new DataView(expanded.buffer);
  }
  byte(value){this.reserve(1);this.view.setUint8(this.offset++,value);}
  int(value){this.reserve(4);this.view.setInt32(this.offset,value);this.offset+=4;}
  text(value){
    const bytes=encoder.encode(value);
    this.reserve(2+bytes.length);
    this.view.setUint16(this.offset,bytes.length);
    this.offset+=2;this.bytes.set(bytes,this.offset);this.offset+=bytes.length;
  }
  tag(type,name){this.byte(type);this.text(name);}
  list(name,type,length){this.tag(LIST,name);this.byte(type);this.int(length);}
  ints(name,values){this.list(name,INT,values.length);for(const value of values)this.int(value);}
  string(name,value){this.tag(STRING,name);this.text(value);}
  finish(){return this.bytes.subarray(0,this.offset);}
}

const key=(x,y,z)=>x+','+y+','+z;
function properties(id,x,y,z,blocks){
  if(baseBlock(id).endsWith('_stairs'))return {facing:directionNames[facing(id)],half:'bottom',shape:'straight',waterlogged:'false'};
  if(id.endsWith('_slab'))return {type:'bottom',waterlogged:'false'};
  if(id.endsWith('_fence')){
    const links=directions.map(([dx,dz],i)=>[directionNames[i],String(fenceConnects(id,blocks.get(key(x+dx,y,z+dz))))]);
    return {...Object.fromEntries(links),waterlogged:'false'};
  }
  if(id.endsWith('_leaves'))return {distance:'7',persistent:'true',waterlogged:'false'};
  if(id.endsWith('_log')||id.endsWith('_stem')||['bamboo_block','hay_block','deepslate','purpur_pillar','quartz_pillar'].includes(id)){
    return {axis:'y'};
  }
  if(id==='grass_block')return {snowy:'false'};
  if(id==='water'||id==='lava')return {level:'0'};
  if(id==='glass_pane'||id.endsWith('_stained_glass_pane')){
    const connected=(dx,dz)=>{
      const neighbor=blocks.get(key(x+dx,y,z+dz));
      return String(Boolean(neighbor&&!neighbor.endsWith('_leaves')&&neighbor!=='water'&&neighbor!=='lava'&&
        !['short_grass','fern','dead_bush','poppy','dandelion','blue_orchid','allium','azure_bluet',
          'oxeye_daisy','cornflower','lily_of_the_valley'].includes(neighbor)&&!neighbor.endsWith('_tulip')));
    };
    return {east:connected(1,0),north:connected(0,-1),south:connected(0,1),west:connected(-1,0),waterlogged:'false'};
  }
  return {};
}

export function structureName(name){
  return name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9_-]+/g,'_')
    .replace(/^[_-]+|[_-]+$/g,'').slice(0,64)||'construcao';
}

export function exportJavaStructure(entries){
  const source=new Map(entries);
  if(!source.size)throw new Error('Coloque pelo menos um bloco ou inclua o piso de grama.');
  const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
  const palette=[],paletteIndex=new Map(), voxels=[];
  for(const [position,storedId] of source){
    const id=baseBlock(storedId);
    const coordinates=position.split(',').map(Number);
    coordinates.forEach((value,axis)=>{
      min[axis]=Math.min(min[axis],value);max[axis]=Math.max(max[axis],value);
    });
    const states=properties(storedId,...coordinates,source);
    const signature=id+JSON.stringify(states);
    if(!paletteIndex.has(signature)){
      paletteIndex.set(signature,palette.length);
      palette.push({id,states});
    }
    voxels.push({coordinates,index:paletteIndex.get(signature)});
  }
  voxels.sort((a,b)=>a.coordinates[1]-b.coordinates[1]||a.coordinates[0]-b.coordinates[0]||a.coordinates[2]-b.coordinates[2]);
  const writer=new NbtWriter();
  writer.tag(COMPOUND,'');
  writer.tag(INT,'DataVersion');writer.int(DATA_VERSION);
  writer.ints('size',max.map((value,axis)=>value-min[axis]+1));
  writer.list('palette',COMPOUND,palette.length);
  for(const {id,states} of palette){
    writer.string('Name','minecraft:'+id);
    if(Object.keys(states).length){
      writer.tag(COMPOUND,'Properties');
      for(const [name,value] of Object.entries(states))writer.string(name,value);
      writer.byte(END);
    }
    writer.byte(END);
  }
  writer.list('blocks',COMPOUND,voxels.length);
  for(const {coordinates,index} of voxels){
    writer.ints('pos',coordinates.map((value,axis)=>value-min[axis]));
    writer.tag(INT,'state');writer.int(index);
    writer.byte(END);
  }
  writer.list('entities',COMPOUND,0);
  writer.byte(END);
  return gzipSync(writer.finish(),{mtime:0});
}
