// Tiny dependency-free WebGL renderer. Static geometry is batched into one draw.
export const V={add:(a,b)=>a.map((v,i)=>v+b[i]),sub:(a,b)=>a.map((v,i)=>v-b[i]),mul:(a,s)=>a.map(v=>v*s),dot:(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len:a=>Math.hypot(...a),norm:a=>{let l=Math.hypot(...a)||1;return a.map(v=>v/l)},mix:(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)};
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function perspective(fov,aspect,near,far){let f=1/Math.tan(fov/2),nf=1/(near-far);return new Float32Array([f/aspect,0,0,0,0,f,0,0,0,0,(far+near)*nf,-1,0,0,2*far*near*nf,0])}
export function lookAt(eye,target,up=[0,1,0]){let z=V.norm(V.sub(eye,target)),x=V.norm(V.cross(up,z));if(V.len(x)<.01)x=[1,0,0];let y=V.cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-V.dot(x,eye),-V.dot(y,eye),-V.dot(z,eye),1])}
export function multiply(a,b){let o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o}
export function project(p,m,w,h){let x=p[0],y=p[1],z=p[2],q=m[3]*x+m[7]*y+m[11]*z+m[15];if(q<=0)return null;return[(m[0]*x+m[4]*y+m[8]*z+m[12])/q*w/2+w/2,(-((m[1]*x+m[5]*y+m[9]*z+m[13])/q)*h/2+h/2),q]}
export class Mesh{
 constructor(){this.data=[];this.transform=null;this.normalTransform=null}
 vertex(p,n,c){if(this.transform)p=this.transform(p);if(this.normalTransform)n=this.normalTransform(n);this.data.push(...p,...n,...c)}
 tri(a,b,c,col,n){n=n||V.norm(V.cross(V.sub(b,a),V.sub(c,a)));this.vertex(a,n,col);this.vertex(b,n,col);this.vertex(c,n,col)}
 quad(a,b,c,d,col,n){this.tri(a,b,c,col,n);this.tri(a,c,d,col,n)}
 box(p,s,col,yaw=0){const [x,y,z]=p,[a,b,c]=s.map(v=>v/2),cs=Math.cos(yaw),sn=Math.sin(yaw),q=(i,j,k)=>[x+i*cs+k*sn,y+j,z-i*sn+k*cs];const points=[q(-a,-b,-c),q(a,-b,-c),q(a,b,-c),q(-a,b,-c),q(-a,-b,c),q(a,-b,c),q(a,b,c),q(-a,b,c)];for(const f of [[0,3,2,1],[4,5,6,7],[0,4,7,3],[1,2,6,5],[3,7,6,2],[0,1,5,4]])this.quad(...f.map(i=>points[i]),col)}
 sphere(p,s,col,segments=10,rings=6){const vert=(i,j)=>{const a=i/segments*Math.PI*2,b=j/rings*Math.PI;return[p[0]+Math.sin(b)*Math.cos(a)*s[0],p[1]+Math.cos(b)*s[1],p[2]+Math.sin(b)*Math.sin(a)*s[2]]};for(let j=0;j<rings;j++)for(let i=0;i<segments;i++){let a=vert(i,j),b=vert(i+1,j),c=vert(i+1,j+1),d=vert(i,j+1);this.quad(a,d,c,b,col)}}
 tube(a,b,r,col,segments=7,r2=r){const dir=V.norm(V.sub(b,a)),u=V.norm(V.cross(dir,Math.abs(dir[1])>.9?[1,0,0]:[0,1,0])),v=V.cross(dir,u);for(let i=0;i<segments;i++){let t=i/segments*Math.PI*2,t2=(i+1)/segments*Math.PI*2,ring=(p,r,t)=>V.add(p,V.add(V.mul(u,Math.cos(t)*r),V.mul(v,Math.sin(t)*r))),a0=ring(a,r,t),a1=ring(a,r,t2),b0=ring(b,r2,t),b1=ring(b,r2,t2);this.quad(a0,b0,b1,a1,col);this.tri(a,a1,a0,col);this.tri(b,b0,b1,col)}}
}
export class Renderer{
 constructor(canvas){this.canvas=canvas;this.gl=canvas.getContext('webgl',{antialias:false,alpha:false,powerPreference:'low-power',preserveDrawingBuffer:false});if(!this.gl)throw Error('WebGL unavailable');let gl=this.gl;const vertex=`attribute vec3 p;attribute vec3 n;attribute vec3 c;uniform mat4 vp;uniform vec3 eye;varying mediump vec3 relative;varying vec3 color;varying float fog;void main(){relative=p-eye;gl_Position=vp*vec4(p,1.);vec3 sun=normalize(vec3(-.45,.9,.35));float light=.63+max(dot(n,sun),0.)*.4;float rim=max(dot(n,normalize(vec3(.6,.2,-.7))),0.)*.1;color=c*(light+rim*.2);fog=clamp(length(p-eye)/32.,0.,.38);}`;const fragment=`precision mediump float;
 varying mediump vec3 relative;
 varying vec3 color;
 varying float fog;
 uniform vec3 toPlayer;
 uniform vec3 support;
 uniform float reach;
 void main(){
  if(reach>0.0){
   float depth=dot(relative,toPlayer);
   float ahead=dot(relative-toPlayer*reach,support);
   if(depth<reach && (ahead>0.012 || dot(toPlayer,support)>-0.1)){
    vec3 offset=relative-toPlayer*depth;
    float r=0.47+0.13*(reach-depth);
    float ratio=dot(offset,offset)/(r*r);
    if(ratio<1.0){
     float pattern=mod(floor(gl_FragCoord.x)+3.0*floor(gl_FragCoord.y),7.0);
     if(ratio<0.4 || pattern>=7.0*smoothstep(0.4,1.0,ratio))discard;
    }
   }
  }
  gl_FragColor=vec4(mix(color,vec3(.16,.24,.23),fog),1.);}`;let compile=(type,src)=>{let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};this.program=gl.createProgram();gl.attachShader(this.program,compile(gl.VERTEX_SHADER,vertex));gl.attachShader(this.program,compile(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(this.program);if(!gl.getProgramParameter(this.program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(this.program));gl.useProgram(this.program);this.attrib=['p','n','c'].map(x=>gl.getAttribLocation(this.program,x));this.uniform={reach:gl.getUniformLocation(this.program,'reach'),toPlayer:gl.getUniformLocation(this.program,'toPlayer'),support:gl.getUniformLocation(this.program,'support'),vp:gl.getUniformLocation(this.program,'vp'),eye:gl.getUniformLocation(this.program,'eye')};this.staticBuffer=gl.createBuffer();this.dynamicBuffer=gl.createBuffer();this.lineBuffer=gl.createBuffer();gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.clearColor(.16,.24,.23,1);this.pixelCap=1;this.draws=0;this.vertices=0}
 setStatic(mesh){let gl=this.gl;gl.bindBuffer(gl.ARRAY_BUFFER,this.staticBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(mesh.data),gl.STATIC_DRAW);this.staticCount=mesh.data.length/9}
 resize(){const w=this.canvas.clientWidth,h=this.canvas.clientHeight,d=Math.min(devicePixelRatio||1,this.pixelCap);if(this.canvas.width!==Math.round(w*d)||this.canvas.height!==Math.round(h*d)){this.canvas.width=Math.round(w*d);this.canvas.height=Math.round(h*d);this.gl.viewport(0,0,this.canvas.width,this.canvas.height)}this.width=w;this.height=h}
 draw(buffer,count,mode){let gl=this.gl;gl.bindBuffer(gl.ARRAY_BUFFER,buffer);this.attrib.forEach((loc,i)=>{gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,36,i*12)});gl.drawArrays(mode,0,count);this.draws++;this.vertices+=count}
 render(eye,target,dynamic,lines,up,player=null,normal=[0,1,0]){let gl=this.gl;this.resize();this.draws=0;this.vertices=0;this.vp=multiply(perspective(1.04,this.width/this.height,.035,70),lookAt(eye,target,up));gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(this.program);gl.uniformMatrix4fv(this.uniform.vp,false,this.vp);gl.uniform3fv(this.uniform.eye,eye);const ray=player?V.sub(player,eye):[0,0,0];
 gl.uniform3fv(this.uniform.toPlayer,V.norm(ray));
 gl.uniform3fv(this.uniform.support,normal);
 gl.uniform1f(this.uniform.reach,V.len(ray));
 this.draw(this.staticBuffer,this.staticCount,gl.TRIANGLES);
 gl.uniform1f(this.uniform.reach,0);
 gl.bindBuffer(gl.ARRAY_BUFFER,this.dynamicBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(dynamic.data),gl.DYNAMIC_DRAW);this.draw(this.dynamicBuffer,dynamic.data.length/9,gl.TRIANGLES);if(lines.length){gl.bindBuffer(gl.ARRAY_BUFFER,this.lineBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(lines),gl.DYNAMIC_DRAW);this.draw(this.lineBuffer,lines.length/9,gl.LINES)}}
}
