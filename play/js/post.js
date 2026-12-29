// Desktop post chain: bloom + the drunk lens. The headset uses in-world tricks instead (no extra passes).
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export function makePost(renderer, scene, camera) {
  const s = renderer.getDrawingBufferSize(new THREE.Vector2());
  const c = new EffectComposer(renderer, new THREE.WebGLRenderTarget(s.x, s.y, { type: THREE.HalfFloatType, samples: 4 }));
  c.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(s.x / 2, s.y / 2), .10, .75, 1.3); c.addPass(bloom);
  const lens = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, D: { value: 0 }, T: { value: 0 }, hurt: { value: 0 }, lid: { value: 0 }, velvet: { value: 0 }, stat: { value: 0 }, moss: { value: 0 }, lens: { value: 0 }, A: { value: 0 } },
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D tDiffuse;uniform float D,T,hurt,lid,velvet,stat,moss,lens,A;varying vec2 u;
    vec3 hue(vec3 c,float a){const vec3 k=vec3(.57735);return c*cos(a)+cross(k,c)*sin(a)+k*dot(k,c)*(1.-cos(a));}
    vec3 S(vec2 p){return texture2D(tDiffuse,clamp(p,.001,.999)).rgb;}
    void main(){vec2 p=u,c=p-.5;float d=clamp(D,0.,1.3),k=d*d;
      // slow swimming
      p+=k*.010*vec2(sin(p.y*9.+T*1.3),cos(p.x*8.+T*1.1));p=.5+(p-.5)*(1.-k*.03*sin(T*.8));
      float an=atan(c.y,c.x),ln=length(c);p+=velvet*.008*c/max(ln,.05)*sin(an*6.+T*.9+ln*14.);p+=stat*.0025*vec2(fract(sin(floor(T*24.)*12.9)*437.)-.5,fract(sin(floor(T*24.)*7.3)*911.)-.5);
      // colour fringing
      vec2 cc=c*(.0002+k*.004+velvet*.003+stat*.0012)*6.;vec3 a=vec3(S(p+cc).r,S(p).g,S(p-cc).b);
      // double vision
      vec2 o=vec2(sin(T*.55)*.038,cos(T*.43)*.013)*smoothstep(.35,1.,d);a=mix(a,S(p+o),.46*smoothstep(.35,.8,d));
      // blur away from the centre
      float rb=smoothstep(.3,1.1,d)*dot(c,c)*.16;if(rb>.001){vec3 s=a;for(int i=1;i<6;i++){s+=S(p-c*rb*float(i)*.45);}a=mix(a,s/6.,.8);}
      float l=dot(a,vec3(.3,.6,.1));a=mix(vec3(l),a,1.+d*.28);a*=1.+.10*k*sin(T*2.1);
      a*=mix(.62,1.,smoothstep(.95,.25,length(c*vec2(1.,.9))*(1.+.5*k)));
      {float g=dot(a,vec3(.3,.6,.1));vec3 s=mix(vec3(.90,1.0,1.13),vec3(1.06,1.0,.92),smoothstep(.0,.35,g));a*=s;a=mix(a,a*a*(3.-2.*min(a,1.))*1.12,.22*step(max(a.r,max(a.g,a.b)),1.));float gr=fract(sin(dot(floor(gl_FragCoord.xy)+floor(T*24.)*vec2(17.3,9.1),vec2(12.9898,78.233)))*43758.5453)-.5;a*=1.+gr*.075;a+=gr*.0016;}
      if(velvet>.001){vec3 h=max(hue(a,sin(T*.45+ln*7.-an)*1.5),0.);a=mix(a,h*1.12,velvet*(.35+.5*smoothstep(.1,.6,ln)));a+=velvet*a*.35*sin(T*1.6+ln*18.);}
      if(stat>.001){vec3 e=a*4.-S(p+vec2(.0014,0.))-S(p-vec2(.0014,0.))-S(p+vec2(0.,.0022))-S(p-vec2(0.,.0022));a=max(a+stat*clamp(e,-.3,.3)*.9,0.);float m=dot(a,vec3(.33));a=mix(a,mix(vec3(m),a,.55)*vec3(.88,1.02,1.18)*1.12,stat);}
      if(moss>.001){vec3 s=(S(p+vec2(.004,.002))+S(p-vec2(.004,-.002))+S(p+vec2(.0,-.005)))/3.;a=mix(a,mix(a,s,.6)*vec3(1.03,1.12,.74)+vec3(.006,.010,.002),moss);}
      a=mix(a,vec3(.35,.01,0.)*(l+.12),hurt*smoothstep(.1,.75,length(c)));
      // blood on the lens: drops that bend the picture, thicker at the edges
      if(lens>.001){float bl=0.,rim=0.;for(int i=0;i<3;i++){float s=float(3+i*4);vec2 g=vec2(u.x*1.7,u.y+(1.-lens)*.06*float(3-i))*s,id=floor(g),f=fract(g)-.5;float h=fract(sin(dot(id,vec2(41.3,289.1))+float(i)*7.)*4375.5),h2=fract(h*57.3),h3=fract(h*913.7);
          float r=(.05+.15*h2*h2)*step(h,lens*(.10+1.5*dot(c,c)));if(r<=0.)continue;vec2 q=f-(vec2(h2,h3)-.5)*.5;float an2=atan(q.y,q.x);float e=min(length(q)-r*(1.+.07*sin(an2*3.+h*40.)+.04*sin(an2*5.+h*90.)),max(abs(q.x)-r*.16,max(q.y,-q.y-r*(1.2+2.*h3))));bl=max(bl,1.-smoothstep(-.006,.012,e));rim=max(rim,smoothstep(-r*.7,0.,e)*step(e,.0));}
        a=mix(a,mix(S(p+c*.05).rgb*vec3(.55,.03,.03)+vec3(.035,.001,.001),vec3(.05,.0,.0),rim*.7),bl*min(1.,lens*3.)*.92);}
      // eyelids
      float e=abs(c.y+.02*sin(c.x*5.))*2.,open=1.-lid;if(lid>.001)a*=smoothstep(open+.12,open-.10,e*.93);
      if(lid>.995)a=vec3(0.);
      gl_FragColor=vec4(a,1.);}`,
  });
  c.addPass(lens); c.addPass(new OutputPass());
  return { composer: c, u: lens.uniforms, bloom, size(w, h, pr) { c.setPixelRatio(pr); c.setSize(w, h); } };
}
