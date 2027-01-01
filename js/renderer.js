import {sceneOrder} from './projects.js';
import {WebGLRenderer,WebGLRenderTarget,PerspectiveCamera,Scene,Mesh,PlaneGeometry,ShaderMaterial,OrthographicCamera} from './three.module.min.js';
import {opening} from './badge.js';
import {smooth} from './studio.js';
import {buildStage as notebook} from './about.js';
import {buildStage as campaign} from './kuaishou.js';
import {buildStage as travel} from './stage.js';
import {buildStage as workflow} from './workflow.js';
import {buildStage as life} from './beyond.js';

// Interpolate the camera keys of the reference Theatre sheet, including the timing handles.
const cubic=(x,y,t)=>3*t*(1-t)*(x*(1-t)+y*t)+t*t*t;
function ease(progress){
  let a=0,b=1;
  for(let i=0;i<13;i++){
    const t=(a+b)*.5;
    if(cubic(.215,.355,t)<progress)a=t;else b=t;
  }
  return cubic(.61,1,(a+b)*.5);
}
export function dolly(camera,t,x,y){
  const k=ease(t/4.367),l=ease(t/4.4),d=ease((t+.033)/3.233);
  camera.position.set(.07*(1-k)+x*.048,.77356-.52356*k+y*.026,1.25069+1.46479*k);
  camera.lookAt(1.25-.9602*l,.60-.40*l,-16.12+16.1262*l);
  camera.rotateZ(-.053*(1-k)+smooth(4.367,4.4,t)*.028);
  camera.fov=10+20*d;camera.updateProjectionMatrix();
}

const mixShader=`
uniform sampler2D beforeMap,afterMap;
uniform float progress,aspect,first;
varying vec2 v;
void main(){
  vec2 xy=(v-.5)*vec2(aspect,1.);
  float d=length(xy);
  float mx=length(vec2(aspect,1.))*.5;
  float ph=progress*3.141593;
  float ripple=sin(ph);
  float turn=atan(xy.y,xy.x);
  float shift=ripple*(.04*sin(3.*turn+ph)+.024*sin(6.*turn-2.*ph));
  float edge=(mx+.31)*progress-.15-d+shift;
  float rim=exp(-abs(edge)*24.)*ripple;
  float amount=smoothstep(-.145,.145,edge);
  if(progress<=0.)amount=0.;
  vec2 bend=xy/(.001+d)*vec2(1./aspect,1.)*rim*.047;
  vec3 a=texture2D(beforeMap,v-bend).rgb;
  vec3 b=texture2D(afterMap,v+bend).rgb;
  vec3 col=mix(a,b,amount);
  col+=mix(vec3(.055,.065,.08),vec3(.14,.30,.66),first)*rim;
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
}`;

export async function start(canvas,getState,fail){
  const context=canvas.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
  if(!context)return;
  const renderer=new WebGLRenderer({canvas,context,alpha:false,antialias:false});
  const stages=[opening,notebook,campaign,travel,workflow,life], cache=[];
  let w=0,h=0,broken=false,elapsed=0,prev=0,tx=0,ty=0,px=0,py=0;
  const size={width:innerWidth,height:innerHeight};
  const targets=[0,1].map(()=>new WebGLRenderTarget(1,1,{depthBuffer:true}));
  const finalScene=new Scene(), screenCamera=new OrthographicCamera(-1,1,1,-1,0,1);
  const uniforms={beforeMap:{value:targets[0].texture},afterMap:{value:targets[1].texture},aspect:{value:1},progress:{value:0},first:{value:1}};
  const surface=new Mesh(new PlaneGeometry(2,2),new ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:mixShader}));
  surface.frustumCulled=false;finalScene.add(surface);
  const stop=()=>{broken=true;fail()};
  renderer.debug.onShaderError=(gl,program,vs,fs)=>{
    console.error('着色器错误',gl.getShaderInfoLog(vs),gl.getShaderInfoLog(fs));stop();
  };
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();stop()});
  canvas.addEventListener('webglcontextrestored',()=>{broken=false;prev=0;requestAnimationFrame(frame)});
  function prepare(i){
    if(!cache[i]){
      const scene=new Scene(),camera=new PerspectiveCamera(32,size.width/size.height,.01,60);
      const stage=stages[sceneOrder[i]]();scene.add(stage.root);camera.position.z=3.84;
      cache[i]={stage,camera,scene};
    }
    return cache[i];
  }
  function paint(i,slot,state,dt){
    const {stage,camera,scene}=prepare(i);
    if(camera.aspect!==w/h){camera.aspect=w/h;camera.updateProjectionMatrix()}
    if(!i)stage.update(camera,elapsed,dt,size,state.travel,state.calm);
    else{
      const t=state.timings[i];
      dolly(camera,t,px,py);
      stage.update(t,elapsed,size,camera);
    }
    renderer.setRenderTarget(targets[slot]);renderer.render(scene,camera);
  }
  function frame(now){
    if(broken)return;
    const state=getState();
    if(now-prev<(state.calm?80:15)&&!state.changed){requestAnimationFrame(frame);return}
    try{
      const dt=Math.min(.06,(now-prev)/1000);prev=now;
      if(!state.calm)elapsed+=dt;
      const speed=1-Math.exp(-dt*5.7);
      px+=((state.calm?0:tx)-px)*speed;py+=((state.calm?0:ty)-py)*speed;
      if(w!==innerWidth||h!==innerHeight){
        w=size.width=innerWidth;h=size.height=innerHeight;
        const dpr=Math.min(devicePixelRatio||1,1.7,Math.sqrt(2450000/(w*h)));
        renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);
        for(const rt of targets)rt.setSize(canvas.width,canvas.height);
        uniforms.aspect.value=w/h;
      }
      const {i,blend}=state;
      paint(i,0,state,dt);
      if(blend>0)paint(i+1,1,state,dt);
      uniforms.progress.value=blend;uniforms.first.value=i===0?1:0;
      renderer.setRenderTarget(null);renderer.render(finalScene,screenCamera);
      if(!broken&&!document.documentElement.classList.contains('rendered'))document.documentElement.classList.add('rendered');
      state.changed=false;
      requestAnimationFrame(frame);
    }catch(e){console.error(e);stop()}
  }
  await prepare(0).stage.ready;
  window.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch')return;
    tx=e.clientX/innerWidth*2-1;ty=1-2*e.clientY/innerHeight;
  },{passive:true});
  document.documentElement.addEventListener('pointerleave',()=>{tx=ty=0});
  requestAnimationFrame(frame);
  const defer=window.requestIdleCallback||((fn)=>setTimeout(fn,450));
  defer(()=>{if(!broken)prepare(1)});
}
