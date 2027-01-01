// Three drafts are printed on separate solids. Their fan opens with the scroll position.
import {ExtrudeGeometry,Shape,MeshBasicMaterial,TorusGeometry,OctahedronGeometry} from './three.module.min.js';
import {studio,smooth,group,flat,quad,photo} from './studio.js';
import {pointerProp,keycap} from './about.js';

const emerald=`
void main(){
  vec2 p=vec2((v.x-.50-.165*smoothstep(.85,1.3,ratio))*ratio,v.y-.55);
  p.x+=pointer*.3;
  float d=length(p*vec2(1.,1.21));
  vec3 col=vec3(.002,.018,.017);
  col+=vec3(.014,.29,.18)*exp(-3.9*d*d);
  float a = p.y-.16*sin(4.*p.x+time*.25)-.33*p.x+.07;
  col+=vec3(.01,.39,.22)*exp(-8.*abs(a));
  col+=vec3(.16,.39,.08)*exp(-18.*abs(a-.27));
  for(int i=0;i<5;i++){
    float w=.028*float(i);
    col+=vec3(.03,.095,.072)*exp(-113.*abs(a+w+.017*sin(3.*p.x+time*.2+float(i)*.7)));
  }
  col+=vec3(.05,.32,.27)*exp(-25.*dot(p-vec2(.18,.17),p-vec2(.18,.17)));
  col*=.34+.66*smoothstep(.04,.58,v.y);
  col*=1.-.64*smoothstep(.29,.74,length(v-.5));
  col*=1.-.64*read;
  float gr=fract(sin(dot(gl_FragCoord.xy,vec2(17.15,78.233)))*42758.234);
  gl_FragColor=vec4(col*(.943+gr*.114),1.);
}`;
function board(s,src,i) {
  const root=group(s.rig);
  const w=.326,h=.56,r=.024,x=w/2,y=h/2;
  const outline=new Shape();
  outline.moveTo(-x+r,-y);outline.lineTo(x-r,-y);outline.quadraticCurveTo(x,-y,x,-y+r);
  outline.lineTo(x,y-r);outline.quadraticCurveTo(x,y,x-r,y);
  outline.lineTo(-x+r,y);outline.quadraticCurveTo(-x,y,-x,y-r);
  outline.lineTo(-x,-y+r);outline.quadraticCurveTo(-x,-y,-x+r,-y);
  const edge=new ExtrudeGeometry(outline,{depth:.013,bevelThickness:.003,bevelSize:.003,bevelSegments:4});
  s.mesh(root,edge,flat([0xa9d6c9,0x0c3231,0xeafff9][i]));
  const face=s.print(652,1120,c=>{
    const dark=i===1;
    c.beginPath();c.roundRect(0,0,652,1120,48);c.clip();
    c.fillStyle=dark?'#102829':'#eefff9'; c.fillRect(0,0,652,1120);
    c.fillStyle=dark?'#b4ff5c':'#156253';c.font='bold 38px sans-serif';
    c.fillText(['文案梳理','版式推演','视觉定稿'][i],42,78);
    c.textAlign='right';c.font='bold 35px monospace';c.fillText('0'+(i+1),605,78);
    c.fillStyle=dark?'#d2f7e4':'#e1efe9';c.beginPath();c.roundRect(28,120,596,960,20);c.fill();
  });
  s.mesh(root,quad(w,h),new MeshBasicMaterial({map:face,alphaTest:.5,side:2}),0,0,.0164);
  src.then(image=>{
    if(!image || s.disposed)return;
    const c=face.image.getContext('2d');
    c.save();c.beginPath();c.roundRect(28,120,596,960,20);c.clip();
    // UV windows on the original QQ design board: left & middle prototypes and final poster.
    const region=[[86,6748,355,609],[547,6748,356,609],[491,2018,221,345]][i];
    c.drawImage(image,...region,28,120,596,960);c.restore();face.needsUpdate=true;
  });
  return root;
}
export function buildStage(){
  const s=studio(emerald);
  const source=photo('w-preview.webp').catch(()=>null);
  const cards=[0,1,2].map(i=>board(s,source,i));
  const mouse=pointerProp(s);
  const key=keycap(s,'AI',.17,.14);
  const stars=Array.from({length:20},(_,i)=>s.mesh(s.rig,new OctahedronGeometry(.010+(i%3)*.003),flat([0xfffddd,0x93e8ef,0xd0ff5e][i%3])));
  const ring=s.mesh(s.rig,new TorusGeometry(.54,.0023,9,130),flat(0xa0fad7));
  function update(t,time,size,camera){
    const {read,show}=s.layout(t,time,size,camera);
    const release=smooth(.23,1.01,t), wave=Math.sin(.94*time);
    cards.forEach((card,i)=>{
      const n=i-1;
      card.position.set(.247*n*release+read*(n? .38*n:.48),.045-.04*n*n+.017*Math.sin(time+i*1.6)-.28*(1-show),.03+i*.091-n*n*.12-.4*(1-show));
      card.rotation.set(-.075+wave*.042,-.28-.15*n+.75*(1-show),-.253*n*release+.048*wave-.1+.36*(1-show));
    });
    ring.position.set(0,.02,-.36);ring.rotation.set(1.23,.17+.1*wave,.15,'ZXY');ring.rotation.z=.44;
    key.position.set(-.34-.39*read,.282+.017*wave,.21);key.rotation.set(.27,.28+.04*wave,.23);
    mouse.position.set(.224+.05*wave+.27*read,-.25+.02*Math.cos(time),.3);mouse.rotation.set(.1,-.2,-.14*wave);
    stars.forEach((star,i)=>{
      const theta=2.4*i+.065*time;
      star.position.set(.605*Math.cos(theta),.47*Math.sin(theta),.21*Math.cos(3*theta));
      star.scale.set(.54,1.09+.48*Math.sin(time+i),.46);
      star.rotation.y=theta*4;
    });
  }
  return {root:s.root,update,dispose:s.dispose};
}
