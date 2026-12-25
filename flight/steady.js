/* The Last Letter: a sharp picture from a smaller one. Every frame is drawn a fraction of a point off from the one before. What the last frames saw is carried along with the flight and added up at the full size of the screen, so leaves, grass and edges come out finer than any single frame. */
import * as THREE from 'three';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
const VS='varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}',halton=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=i/b|0}return r},JIT=Array.from({length:32},(_,i)=>[halton(i+1,2)-.5,halton(i+1,3)-.5]);
export function makeSteady(renderer,cam,o){
 const mat=(u,f)=>new THREE.ShaderMaterial({toneMapped:false,depthTest:false,depthWrite:false,blending:THREE.NoBlending,uniforms:u,vertexShader:VS,fragmentShader:'varying vec2 vU;'+f}),v=x=>({value:x});
 /* light becomes color first, at the small size */
 const tone=mat({t:v(null),g:v(o.glow),toneMappingExposure:v(1),uF:v(0)},`uniform sampler2D t,g;uniform float uF;
 #include <tonemapping_pars_fragment>
 void main(){vec3 c=sRGBTransferOETF(vec4(clamp(ACESFilmicToneMapping(max(texture2D(t,vU).rgb,vec3(0.))+texture2D(g,vU).rgb),0.,1.),1.)).rgb;float n=fract(52.9829189*fract(dot(gl_FragCoord.xy+uF*5.588238,vec2(.06711056,.00583715))));gl_FragColor=vec4(c+(n-.5)/255.,1.);}`);
 const join=mat({tC:v(null),tD:v(null),tH:v(null),uL:v(new THREE.Vector2()),uO:v(new THREE.Vector2()),uJ:v(new THREE.Vector2()),uM:v(new THREE.Matrix4()),uP:v(new THREE.Vector4()),uK:v(3),uN:v(1),uG:v(new THREE.Vector4(.025,.13,.25,.7)),uW:v(new THREE.Vector3(1,14,1.25))},`uniform sampler2D tC,tH;uniform highp sampler2D tD;uniform vec2 uL,uO,uJ;uniform mat4 uM;uniform vec4 uP;uniform float uK,uN;uniform vec4 uG;uniform vec3 uW;
 vec3 Y(vec3 c){return vec3(dot(c,vec3(.25,.5,.25)),dot(c,vec3(.5,0.,-.5)),dot(c,vec3(-.25,.5,-.25)));}
 vec3 I(vec3 c){return vec3(c.x+c.y-c.z,c.x+c.z,c.x-c.y-c.z);}
 vec3 old(vec2 u){vec2 T=1./uO,p=u*uO,c=floor(p-.5)+.5,f=p-c;vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2;vec2 a=(c-1.)*T,b=(c+w2/w)*T,d=(c+2.)*T;
  vec4 s=vec4(texture2D(tH,vec2(b.x,a.y)).rgb,1.)*w.x*w0.y+vec4(texture2D(tH,vec2(a.x,b.y)).rgb,1.)*w0.x*w.y+vec4(texture2D(tH,b).rgb,1.)*w.x*w.y+vec4(texture2D(tH,vec2(d.x,b.y)).rgb,1.)*w3.x*w.y+vec4(texture2D(tH,vec2(b.x,d.y)).rgb,1.)*w.x*w3.y;return max(s.rgb/s.a,vec3(0.));}
 void main(){vec2 p=vU*uL+uJ;ivec2 c=ivec2(floor(p)),M=ivec2(uL)-1;vec2 f=p-vec2(c)-.5;
  /* the nearest thing around this point decides how it moved */
  float z=texelFetch(tD,clamp(c,ivec2(0),M),0).r;z=min(z,texelFetch(tD,clamp(c+ivec2(1,1),ivec2(0),M),0).r);z=min(z,texelFetch(tD,clamp(c+ivec2(-1,1),ivec2(0),M),0).r);z=min(z,texelFetch(tD,clamp(c+ivec2(1,-1),ivec2(0),M),0).r);z=min(z,texelFetch(tD,clamp(c+ivec2(-1,-1),ivec2(0),M),0).r);
  float d=uP.z*uP.w/(uP.w-z*(uP.w-uP.z));vec4 e=vec4((vU*2.-1.)*uP.xy*d,-d,1.);vec4 g=uM*e;vec2 h=g.xy/g.w*.5+.5;
  float mv=smoothstep(uW.x,uW.y,length((h-vU)*uO)),pen=mix(uK,min(uK,2.6),mv);
  vec3 S=vec3(0.),m=S,q=S,lo=vec3(9.),hi=vec3(-9.);vec3 S2=vec3(0.);float W=0.,W2=0.,best=0.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec3 s=Y(texelFetch(tC,clamp(c+ivec2(x,y),ivec2(0),M),0).rgb);vec2 d=vec2(x,y)-f;float w=exp(-pen*dot(d,d)),w2=exp(-1.15*dot(d,d));S+=s*w;W+=w;S2+=s*w2;W2+=w2;best=max(best,w);m+=s;q+=s*s;lo=min(lo,s);hi=max(hi,s);}
  S/=W;S2/=W2;m/=9.;q=sqrt(max(q/9.-m*m,vec3(0.)));
  /* close things that rush past change too much to be remembered for long */float a=mix(mix(uG.x,uG.y,best),mix(uG.z,uG.w,best),mv);if(uN>.5||g.w<=0.||h.x<0.||h.y<0.||h.x>1.||h.y>1.)a=1.;vec3 r=S;
  if(a<1.){vec3 H=Y(old(h)),A=max(lo,m-uW.z*q),B=min(hi,m+uW.z*q),C=.5*(A+B),E=.5*(B-A)+1e-4,V=H-C,k=abs(V/E);float t=max(k.x,max(k.y,k.z));if(t>1.)H=C+V/t;/* fire and leaves that were not there a moment ago have only the small picture to go by: smooth, not blocky */float n=smoothstep(1.1,2.6,t);r=mix(H,mix(S,S2,n),mix(a,max(a,.35),n));}else r=S2;
  gl_FragColor=vec4(clamp(I(r),0.,1.),1.);}`);
 const show=mat({t:v(null),uS:v(o.sharp),tB:v(null),uC:v(new THREE.Vector4(9,9,1,1)),toneMappingExposure:v(1)},`uniform sampler2D t,tB;uniform float uS;uniform vec4 uC;
 #include <tonemapping_pars_fragment>
 void main(){ivec2 p=ivec2(gl_FragCoord.xy),M=textureSize(t,0)-1;vec3 e=texelFetch(t,min(p,M),0).rgb,n=texelFetch(t,min(p+ivec2(0,1),M),0).rgb,s=texelFetch(t,max(p-ivec2(0,1),ivec2(0)),0).rgb,E=texelFetch(t,min(p+ivec2(1,0),M),0).rgb,w=texelFetch(t,max(p-ivec2(1,0),ivec2(0)),0).rgb;
  vec3 lo=min(e,min(min(n,s),min(E,w))),hi=max(e,max(max(n,s),max(E,w))),k=sqrt(clamp(min(lo,1.-hi)/max(hi,vec3(1e-3)),0.,1.))*(-.2*uS);vec3 c=clamp((e+(n+s+E+w)*k)/(1.+4.*k),0.,1.);vec2 r=(vU*2.-1.-uC.xy)/uC.zw;if(max(abs(r.x),abs(r.y))<.99){vec4 b=texture2D(tB,r*.5+.5);if(b.a>.003)c=mix(c,sRGBTransferOETF(vec4(clamp(ACESFilmicToneMapping(b.rgb/b.a),0.,1.),1.)).rgb,b.a);}gl_FragColor=vec4(c,1.);}`),bird=new THREE.WebGLRenderTarget(o.bird,o.bird,{type:THREE.HalfFloatType,samples:4}),bc=new THREE.PerspectiveCamera(),crop=new THREE.Matrix4();bc.matrixAutoUpdate=false;bc.layers.set(2);
 const R=(t,f)=>new THREE.WebGLRenderTarget(4,4,{type:t,depthBuffer:false,minFilter:f,magFilter:f,generateMipmaps:false}),low=R(THREE.UnsignedByteType,THREE.NearestFilter);let A=R(THREE.HalfFloatType,THREE.LinearFilter),B=A.clone(),n=0,fresh=2;
 const quad=new FullScreenQuad(),run=(m,t)=>{quad.material=m;renderer.setRenderTarget(t);quad.render(renderer)};
 const vp=new THREE.Matrix4(),pv=new THREE.Matrix4(),at=new THREE.Vector3(),was=new THREE.Vector3(1e9,0,0),dr=new THREE.Vector2();
 return{frame:{value:0},join,show,reset(){fresh=2},
  size(w,h){w=Math.floor(w);h=Math.floor(h);low.setSize(w,h);renderer.getDrawingBufferSize(dr);if(A.width!==dr.x||A.height!==dr.y){A.setSize(dr.x,dr.y);B.setSize(dr.x,dr.y);fresh=2}join.uniforms.uL.value.set(w,h);join.uniforms.uO.value.copy(dr);const s=dr.x/w;join.uniforms.uK.value=Math.min(5,2.2*Math.max(1,s*s*.85))},
  /* before the frame: move the picture by less than a point */
  begin(){n++;this.frame.value=n%64;const j=JIT[n%32],u=join.uniforms,L=u.uL.value,e=cam.projectionMatrix.elements;cam.updateMatrixWorld();vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);u.uP.value.set(1/e[0],1/e[5],cam.near,cam.far);u.uJ.value.set(j[0],j[1]);e[8]-=2*j[0]/L.x;e[9]-=2*j[1]/L.y},
  /* after it: b = the finished small frame, body = the raven, which flies along with the camera */
  end(b,body,r,over,scene,own){const e=cam.projectionMatrix.elements,u=join.uniforms;e[8]+=2*u.uJ.value.x/u.uL.value.x;e[9]+=2*u.uJ.value.y/u.uL.value.y;const auto=renderer.autoClear;renderer.autoClear=false;
   if(cam.position.distanceTo(was)>25)fresh=1;was.copy(cam.position);u.uM.value.multiplyMatrices(pv,cam.matrixWorld);
   tone.uniforms.t.value=b.texture;tone.uniforms.toneMappingExposure.value=renderer.toneMappingExposure;tone.uniforms.uF.value=n%64;run(tone,low);
   u.tC.value=low.texture;u.tD.value=b.depthTexture;u.tH.value=A.texture;u.uN.value=fresh>0?1:0;if(fresh>0)fresh--;run(join,B);
   /* the raven: always at full sharpness, in a small square of its own that is laid over the finished picture */
   at.setFromMatrixPosition(body.matrixWorld).applyMatrix4(cam.matrixWorldInverse);const D=-at.z,C=show.uniforms.uC.value;if(body.visible&&D>r+.5){const cx=at.x*e[0]/D,cy=at.y*e[5]/D,hx=r*e[0]/(D-r*.5),hy=r*e[5]/(D-r*.5);C.set(cx,cy,hx,hy);crop.set(1/hx,0,0,-cx/hx,0,1/hy,0,-cy/hy,0,0,1,0,0,0,0,1);bc.near=cam.near;bc.far=cam.far;bc.projectionMatrix.multiplyMatrices(crop,cam.projectionMatrix);bc.projectionMatrixInverse.copy(bc.projectionMatrix).invert();bc.matrixWorld.copy(cam.matrixWorld);bc.matrixWorldInverse.copy(cam.matrixWorldInverse);bc.matrixWorldAutoUpdate=false;
    own.uD.value=b.depthTexture;own.uX.value.set((cx-hx)*.5+.5,(cy-hy)*.5+.5,hx/o.bird,hy/o.bird);own.uY.value.set(cam.near,cam.far,1);own.mats.forEach(m=>{m.colorWrite=m.depthWrite=true});const sa=renderer.shadowMap.autoUpdate,wa=scene.matrixWorldAutoUpdate,ca=renderer.getClearAlpha();renderer.shadowMap.autoUpdate=false;scene.matrixWorldAutoUpdate=false;renderer.setRenderTarget(bird);renderer.setClearAlpha(0);renderer.clear();renderer.render(scene,bc);renderer.setClearAlpha(ca);renderer.shadowMap.autoUpdate=sa;scene.matrixWorldAutoUpdate=wa;own.mats.forEach(m=>{m.colorWrite=m.depthWrite=false});own.uD.value=own.NO;own.uY.value.z=0;show.uniforms.tB.value=bird.texture;show.uniforms.toneMappingExposure.value=renderer.toneMappingExposure}else C.set(9,9,1,1);
   show.uniforms.t.value=B.texture;run(show,null);if(over)renderer.render(over,cam);renderer.autoClear=auto;[A,B]=[B,A];pv.copy(vp)}}}
