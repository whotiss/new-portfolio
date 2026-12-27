/* The Last Letter on phones: may this phone add up its frames? */
import * as THREE from 'three';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
/* Asked with a small real drawing in the same kinds of pictures the flight uses (wide-range color with depth, ten-bit color, smoothed half floats), read back and compared. Whatever goes wrong, the answer is no, and the flight is drawn the older way */
export function joins(r){const bin=[],keep=x=>(bin.push(x),x);let ok=false;try{const g=r.getContext();
 if(!((g.getShaderPrecisionFormat(g.FRAGMENT_SHADER,g.HIGH_FLOAT)||{}).precision>=23)||!g.getExtension('EXT_color_buffer_float')||g.getParameter(g.MAX_TEXTURE_SIZE)<4096)return false;
 for(let i=0;i<9&&g.getError();i++);
 const N=8,T=o=>keep(new THREE.WebGLRenderTarget(N,N,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:false,depthBuffer:false,...o})),
  a=T({type:THREE.HalfFloatType,format:THREE.RGBFormat,internalFormat:'R11F_G11F_B10F',minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:true,depthTexture:keep(new THREE.DepthTexture(N,N,THREE.UnsignedIntType))}),b=T({type:'UNSIGNED_INT_2_10_10_10_REV',internalFormat:'RGB10_A2'}),c=T({type:THREE.HalfFloatType,depthBuffer:true,samples:4}),d=T({}),
  M=(u,z,f,o)=>keep(new THREE.ShaderMaterial({toneMapped:false,depthTest:!!z,depthWrite:!!z,blending:THREE.NoBlending,uniforms:u,vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,${z?'uv.x-.5':'0.'},1.);}`,fragmentShader:'varying vec2 u;'+f})),
  q=keep(new FullScreenQuad()),run=(m,t)=>{r.setRenderTarget(t);r.clear();q.material=m;q.render(r)};
 run(M({},1,'void main(){gl_FragColor=vec4(u.x*6.,u.y*2.,.5,1.);}'),a);
 run(M({t:{value:a.texture},z:{value:a.depthTexture}},0,'uniform sampler2D t;uniform highp sampler2D z;void main(){ivec2 p=ivec2(gl_FragCoord.xy);vec3 c=texelFetch(t,p,0).rgb;gl_FragColor=vec4(c.r/6.,texelFetch(z,p,0).r,c.g/2.,1.);}'),b);
 run(M({t:{value:b.texture}},0,'uniform sampler2D t;void main(){gl_FragColor=vec4(texture2D(t,u+vec2(.5/8.,0.)).rgb*3.,1.);}'),c);
 run(M({t:{value:c.texture}},0,'uniform sampler2D t;void main(){gl_FragColor=vec4(texture2D(t,u).rgb/3.,1.);}'),d);
 const o=new Uint8Array(N*N*4);r.readRenderTargetPixels(d,0,0,N,N,o);ok=!g.getError();
 for(let y=1;y<N-1&&ok;y++)for(let x=1;x<N-1;x++){const k=(y*N+x)*4,X=(x+1)/N,Y=(y+.5)/N;if(Math.abs(o[k]/255-X)>.02||Math.abs(o[k+1]/255-(.25+X*.5))>.02||Math.abs(o[k+2]/255-Y)>.02){ok=false;break}}
}catch(e){ok=false}finally{r.setRenderTarget(null);bin.forEach(x=>x.dispose())}return ok}
