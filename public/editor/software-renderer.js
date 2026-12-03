import { Matrix4, Vector3, Vector4 } from './vendor/three.module.min.js';

export class SoftwareRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.context = canvas.getContext('2d');
    this.textures = new WeakMap();
    this.depth = null;
  }

  setSize(width, height, moving=false) {
    const pixelBudget=moving?240000:650000;
    const scale = Math.min(1, Math.sqrt(pixelBudget / (width * height)));
    this.canvas.width = Math.max(1, Math.round(width * scale));
    this.canvas.height = Math.max(1, Math.round(height * scale));
    this.image = this.context.createImageData(this.canvas.width, this.canvas.height);
    this.depth = new Float32Array(this.canvas.width * this.canvas.height);
  }

  drawTriangle(a, b, c, material) {
    const width = this.canvas.width, height = this.canvas.height;
    const minX = Math.max(0, Math.floor(Math.min(a.x, b.x, c.x)));
    const maxX = Math.min(width - 1, Math.ceil(Math.max(a.x, b.x, c.x)));
    const minY = Math.max(0, Math.floor(Math.min(a.y, b.y, c.y)));
    const maxY = Math.min(height - 1, Math.ceil(Math.max(a.y, b.y, c.y)));
    const denominator = (b.y-c.y)*(a.x-c.x)+(c.x-b.x)*(a.y-c.y);
    // Projected winding is reversed because screen-space Y points down.
    if (Math.abs(denominator)<.001 || (denominator>0 && material.side!==2)) return;
    const source = material.map?.image;
    let pixels;
    if (source) {
      if (!this.textures.has(source)) {
        this.textures.set(source,source.getContext('2d').getImageData(0,0,source.width,source.height).data);
      }
      pixels=this.textures.get(source);
    }
    const color=material.color.getHex();
    const red=(color>>16)&255, green=(color>>8)&255, blue=color&255;
    const output=this.image.data;
    for (let y=minY;y<=maxY;y++) for (let x=minX;x<=maxX;x++) {
      const rx=x+.5-c.x,ry=y+.5-c.y;
      const u=((b.y-c.y)*rx+(c.x-b.x)*ry)/denominator;
      const v=((c.y-a.y)*rx+(a.x-c.x)*ry)/denominator;
      const w=1-u-v;
      if(u<0||v<0||w<0)continue;
      const z=u*a.z+v*b.z+w*c.z;
      const index=y*width+x;
      if(z>=this.depth[index])continue;
      const offset=index*4;
      if(pixels){
        const pa=u*a.inverseW,pb=v*b.inverseW,pc=w*c.inverseW;
        const reciprocal=1/(pa+pb+pc);
        const texU=(pa*a.u+pb*b.u+pc*c.u)*reciprocal;
        const texV=(pa*a.v+pb*b.v+pc*c.v)*reciprocal;
        const tx=Math.min(source.width-1,Math.max(0,Math.floor(texU*source.width)));
        const ty=Math.min(source.height-1,Math.max(0,Math.floor((1-texV)*source.height)));
        const texel=(ty*source.width+tx)*4;
        if(pixels[texel+3]<128)continue;
        output[offset]=pixels[texel]*red/255;
        output[offset+1]=pixels[texel+1]*green/255;
        output[offset+2]=pixels[texel+2]*blue/255;
      }else{
        output[offset]=red;output[offset+1]=green;output[offset+2]=blue;
      }
      output[offset+3]=255;
      this.depth[index]=z;
    }
  }

  drawLine(a,b,color) {
    const width=this.canvas.width,height=this.canvas.height;
    const dx=b.x-a.x,dy=b.y-a.y;
    const steps=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy)));
    if(Math.max(a.x,b.x)<0||Math.min(a.x,b.x)>=width||
       Math.max(a.y,b.y)<0||Math.min(a.y,b.y)>=height)return;
    for(let i=0;i<=steps;i++){
      const t=steps?i/steps:0;
      const x=Math.floor(a.x+(b.x-a.x)*t),y=Math.floor(a.y+(b.y-a.y)*t);
      if(x<0||x>=width||y<0||y>=height)continue;
      const index=y*width+x,z=a.z+(b.z-a.z)*t;
      if(z>this.depth[index]+.000005)continue;
      const offset=index*4,output=this.image.data;
      output[offset]=color>>16;output[offset+1]=(color>>8)&255;output[offset+2]=color&255;output[offset+3]=255;
    }
  }

  render(scene,camera) {
    this.image.data.fill(0);
    this.depth.fill(Infinity);
    scene.updateMatrixWorld(true);
    const view=new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    const transform=new Matrix4(), model=new Matrix4(),instance=new Matrix4();
    const point=new Vector4(), width=this.canvas.width, height=this.canvas.height;
    const lines=[];
    const cameraPosition=camera.position;
    scene.traverseVisible(object=>{
      if(object.isLineSegments){lines.push(object);return;}
      if(!object.isMesh)return;
      const {position,uv}=object.geometry.attributes;
      const indices=object.geometry.index;
      const groups=Array.isArray(object.material)?object.geometry.groups:[{start:0,count:indices.count,materialIndex:0}];
      const count=object.isInstancedMesh?object.count:1;
      const {softwareFaces,cells}=object.userData;
      for(let i=0;i<count;i++){
        let mask=softwareFaces?.[i]??63;
        if(!mask)continue;
        if(softwareFaces){
          const {x,y,z}=cells[i];
          mask&=(cameraPosition.x>x+1?1:0)|(cameraPosition.x<x?2:0)|
            (cameraPosition.y>y+1?4:0)|(cameraPosition.y<y?8:0)|
            (cameraPosition.z>z+1?16:0)|(cameraPosition.z<z?32:0);
          if(!mask)continue;
        }
        model.copy(object.matrixWorld);
        if(object.isInstancedMesh){object.getMatrixAt(i,instance);model.multiply(instance);}
        transform.multiplyMatrices(view,model);
        const vertices=[];
        const project=v=>{
          if(vertices[v])return vertices[v];
          point.set(position.getX(v),position.getY(v),position.getZ(v),1).applyMatrix4(transform);
          const inverseW=1/point.w;
          return vertices[v]={x:(point.x*inverseW+1)*width/2,y:(1-point.y*inverseW)*height/2,
            z:point.z*inverseW,u:uv.getX(v),v:uv.getY(v),inverseW};
        };
        for(const {start,count:total,materialIndex} of groups){
          if(!(mask&(1<<materialIndex)))continue;
          const material=Array.isArray(object.material)?object.material[materialIndex]:object.material;
          for(let j=start;j<start+total;j+=3){
            this.drawTriangle(project(indices.getX(j)),project(indices.getX(j+1)),project(indices.getX(j+2)),material);
          }
        }
      }
    });
    for(const line of lines){
      const {position}=line.geometry.attributes,color=line.material.color.getHex();
      transform.multiplyMatrices(view,line.matrixWorld);
      for(let i=0;i<position.count;i+=2){
        const a=new Vector3().fromBufferAttribute(position,i).applyMatrix4(transform);
        const b=new Vector3().fromBufferAttribute(position,i+1).applyMatrix4(transform);
        this.drawLine({x:(a.x+1)*width/2,y:(1-a.y)*height/2,z:a.z},
          {x:(b.x+1)*width/2,y:(1-b.y)*height/2,z:b.z},color);
      }
    }
    this.context.putImageData(this.image,0,0);
  }
}
