// Cetim em movimento (WebGL). Usado na abertura enquanto a foto não chega.
const FRAG=`precision highp float;uniform vec2 r;uniform float t,s,z;uniform vec3 a,b,c;
float h(vec2 p){
  p+=vec2(s*3.7,s*1.9);
  vec2 q=p+.34*vec2(sin(p.y*1.5+t*.11+s),sin(p.x*1.2-t*.09));
  q+=.16*vec2(sin(q.y*2.9-t*.13),cos(q.x*2.3+t*.1));
  float d=q.x*.86+q.y*.52;
  float f=sin(d*3.1+1.3*sin(q.y*1.1+s*2.))*.55;
  f+=sin(d*6.7+2.1*sin(q.y*.8-t*.07)+s)*.2;
  f+=sin(d*13.+3.*sin(q.y*1.7+s*4.))*.045;
  return f;
}
void main(){
  vec2 p=(gl_FragCoord.xy*2.-r)/min(r.x,r.y)*z;
  float e=.012;float k=h(p);
  vec3 n=normalize(vec3(k-h(p+vec2(e,0.)),k-h(p+vec2(0.,e)),e*1.55));
  vec3 l=normalize(vec3(-.55,.62,.62)),l2=normalize(vec3(.7,-.2,.55));
  float d=max(dot(n,l),0.),d2=max(dot(n,l2),0.);
  float sp=pow(max(dot(reflect(-l,n),vec3(0.,0.,1.)),0.),7.),sp2=pow(max(dot(reflect(-l2,n),vec3(0.,0.,1.)),0.),16.);
  float v=.18+.62*d+.2*d2+.12*k;
  vec3 o=mix(a,b,smoothstep(.12,.72,v));o=mix(o,c,smoothstep(.62,1.05,v)*.75+sp*.34+sp2*.2);
  float g=fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5);
  gl_FragColor=vec4(o+(g-.5)*.012,1.);
}`;
function cetim(cv,o){
  const g=cv.getContext('webgl',{antialias:false,preserveDrawingBuffer:!!o.still});if(!g)return null;
  const mk=(k,s)=>{const x=g.createShader(k);g.shaderSource(x,s);g.compileShader(x);return x};
  const P=g.createProgram();g.attachShader(P,mk(g.VERTEX_SHADER,'attribute vec2 v;void main(){gl_Position=vec4(v,0.,1.);}'));g.attachShader(P,mk(g.FRAGMENT_SHADER,FRAG));g.linkProgram(P);
  if(!g.getProgramParameter(P,g.LINK_STATUS))return null;
  g.useProgram(P);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(P,0,'v');g.vertexAttribPointer(g.getAttribLocation(P,'v'),2,g.FLOAT,false,0,0);
  const u=n=>g.getUniformLocation(P,n),rgb=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255);
  ['a','b','c'].forEach((n,i)=>g.uniform3fv(u(n),rgb(o.cores[i])));g.uniform1f(u('s'),o.s||0);g.uniform1f(u('z'),o.z||1);
  const U=u('t'),R=u('r');
  return t=>{g.viewport(0,0,cv.width,cv.height);g.uniform2f(R,cv.width,cv.height);g.uniform1f(U,t);g.drawArrays(g.TRIANGLES,0,3)};
}
