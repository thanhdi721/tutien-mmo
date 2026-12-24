(()=>{
let art=$('#art');const stage=$('#stage'),spark=$('#spark'),fx=spark.getContext('2d'),image=new Image(),{sin,cos,PI,min,max,abs,pow}=Math,TAU=2*PI;
const W=1672,H=941;
let render,scale,ready=false;
function size(){
 let w=innerWidth,h=innerHeight,portrait=w<=h,top=portrait?min(h*.136,w*.265):0;
 let height=portrait?(h-top-$('nav').offsetHeight)*1.07:min(h,w/1.52);
 if(w/h>1.9)height=h*1.02;
 let width=height*W/H;
 if(!portrait&&w/h<1.52){height=h*1.035;width=height*W/H}
 stage.style.cssText='width:'+width+'px;height:'+height+'px;top:'+top+'px;'+(portrait?'mask-image:linear-gradient(transparent,#000 6%,#000 88%,transparent)':width<w?'mask-image:linear-gradient(90deg,transparent,#000 5%,#000 95%,transparent)':'');
 $('#touch').style.cssText='top:'+(top+height*.45)+'px;left:50%';
 scale=min(1.25,Math.max(.55,width/W*devicePixelRatio));
 spark.width=Math.round(W*scale);spark.height=Math.round(H*scale);
 fx.setTransform(scale,0,0,scale,0,0);
 art.width=W;art.height=H;
 if(portrait)$('#reward').style.left=(50+22*w/width)+'%';else $('#reward').style.left='';
}
size();window.addEventListener('resize',size);
function makeRig(gl){
 // Depth-weighted cloth and breathing rig on a tessellated portrait.
 let program=gl.createProgram();
 function shader(type,code){let s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(program,s)}
 shader(gl.VERTEX_SHADER,`
 attribute vec2 point;uniform float t;varying vec2 uv;
 float band(float x,float a,float b,float c,float d){return smoothstep(a,b,x)*(1.-smoothstep(c,d,x));}
 void main(){
 vec2 size=vec2(1672.,941.);uv=point/size;
 vec2 p=point;float dx=p.x-836.,x=abs(dx),y=p.y;
 float breath=sin(t*1.57),lift=cos(t*1.57);
 float head=(1.-smoothstep(75.,180.,x))*band(y,0.,18.,216.,287.);
 float ribs=(1.-smoothstep(176.,380.,x))*band(y,125.,265.,342.,480.);
 float hands=(1.-smoothstep(110.,260.,x))*band(y,311.,392.,440.,476.);
 float hair=band(x,67.,196.,342.,458.)*band(y,110.,231.,310.,381.);
 float silk=band(x,218.,330.,533.,625.)*band(y,238.,342.,498.,614.);
 float sway=sin(t*1.95-x*.014+sign(dx)*.6);
 float z=breath*(head*3.+ribs*9.)+5.*hands*sin(t*1.57-.6);
 p.y-=head*9.5*breath+ribs*8.6*breath+hands*10.*sin(t*1.57-.6);
 p.y+=hair*(13.*sway-3.*breath)+silk*10.*sin(t*1.65+y*.024-x*.016);
 p.x+=ribs*dx*.022*breath+hair*7.2*cos(t*1.7+x*.02)+silk*7.*sway+head*lift*.9;
 p=(p-vec2(836.,382.))*(1850./(1850.-z))+vec2(836.,382.);
 gl_Position=vec4((p/size*2.-1.)*vec2(1.,-1.),0.,1.);
 }`);
 shader(gl.FRAGMENT_SHADER,`precision mediump float;uniform sampler2D picture;uniform vec3 dye;varying vec2 uv;
 void main(){vec4 col=texture2D(picture,uv); vec2 d=abs(uv-vec2(.5,.466)); float mask=(1.-smoothstep(.19,.26,d.x))*(1.-smoothstep(.16,.216,d.y)); float blue=smoothstep(.015,.16,col.b-col.r);gl_FragColor=vec4(mix(col.rgb,dye*(col.g+.15),mask*blue*step(.01,dye.r)),1.);}`);
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('rig');
 gl.useProgram(program);
 let points=[],indices=[],nx=168,ny=96;
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
 let a=points.length/2,b=a+nx+1;points.push(i*W/nx,j*H/ny);
 if(j<ny&&i<nx)indices.push(a,b,a+1,a+1,b,b+1)}
 function buffer(type,data){gl.bindBuffer(type,gl.createBuffer());gl.bufferData(type,data,gl.STATIC_DRAW)}
 buffer(gl.ARRAY_BUFFER,new Float32Array(points));buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices));
 let attr=gl.getAttribLocation(program,'point');gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
 for(let p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 let dye=gl.getUniformLocation(program,"dye");let time=gl.getUniformLocation(program,'t');
 return t=>{gl.uniform3fv(dye,[[0,0,0],[1.65,.2,.15],[1.1,.36,1.65],[1.55,1,.22]][state.dao.skin]);gl.viewport(0,0,W,H);gl.uniform1f(time,t);gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)}
}
function softRig(c){
 // Local feathered layers keep the architecture and feet still.
 function layer(x,y,w,h){
 let el=document.createElement('canvas');el.width=w;el.height=h;let a=el.getContext('2d');
 a.drawImage(image,x,y,w,h,0,0,w,h);a.globalCompositeOperation='destination-in';
 for(let axis of [0,1]){let g=a.createLinearGradient(0,0,axis?w:0,axis?0:h);g.addColorStop(0,'transparent');g.addColorStop(.14,'black');g.addColorStop(.82,'black');g.addColorStop(1,'transparent');a.fillStyle=g;a.fillRect(0,0,w,h)}
 return (dx,dy,ex=0,ey=0)=>c.drawImage(el,x+dx-ex/2,y+dy-ey,w+ex,h+ey)
 }
 let center=layer(667,0,339,328),torso=layer(485,186,704,314),hands=layer(662,339,351,133),left=layer(355,143,337,240),right=layer(977,147,331,236);
 return t=>{let b=sin(t*1.57);c.drawImage(image,0,0);left(-5*b,9*sin(1.87*t),2*b);right(5*b,9*sin(1.87*t+1),2*b);torso(0,-4.5*b,8*b,3*b);center(0,-7.8*b);hands(0,-7.5*sin(t*1.57-.6))}
}
image.onload=()=>{
 if(render){const old=document.getElementById('art');const clone=old.cloneNode();old.replaceWith(clone);art=clone}
 let gl=art.getContext('webgl',{alpha:false,antialias:false,depth:false});
 try{render=gl?makeRig(gl):softRig(art.getContext('2d'))}catch(e){console.warn(e);let replacement=document.createElement('canvas');replacement.id='art';replacement.width=W;replacement.height=H;art.replaceWith(replacement);art=replacement;render=softRig(replacement.getContext('2d'))}
 ready=true;
};
let shown=-1;
 window.refresh10=()=>{
  const k=school5();window.path10?.();if(k===shown)return;shown=k;
  const url=k?'school'+k+'.webp':'art.png';
  image.src=url;document.documentElement.style.setProperty('--hero10','url('+url+')');
  document.documentElement.style.setProperty('--tone10',[0,-166,-118,91][k]+'deg')
 };
 window.refresh10();window.addEventListener('storage',window.refresh10);
function sprite(stops){
 let el=document.createElement('canvas');el.width=el.height=128;let a=el.getContext('2d'),g=a.createRadialGradient(64,64,0,64,64,64);
 stops.forEach(([f,c])=>g.addColorStop(f,c));a.fillStyle=g;a.fillRect(0,0,128,128);return el
}
const aqua=sprite([[0,'#faffff'],[.09,'#caffff'],[.26,'#31f9e9ac'],[1,'#08bcca00']]),amber=sprite([[0,'#fff'],[.16,'#fff7bf'],[.36,'#ffbf57ab'],[1,'#ffa23900']]);
function glow(x,y,r,img=aqua,a=1){fx.globalAlpha=a;fx.drawImage(img,x-r,y-r,2*r,2*r)}
function star(x,y,r,a,img){glow(x,y,r,img,a);fx.globalAlpha=a;fx.fillStyle='#fffbe7';fx.beginPath();fx.moveTo(x-r*.7,y);fx.lineTo(x-r*.08,y-r*.07);fx.lineTo(x,y-r);fx.lineTo(x+r*.09,y-r*.07);fx.lineTo(x+r*.7,y);fx.lineTo(x+r*.08,y+r*.07);fx.lineTo(x,y+r);fx.lineTo(x-r*.08,y+r*.07);fx.fill()}
const paths=[[[603,227],[428,151],[332,347],[602,374],[696,387],[737,441],[838,423]],[[1103,308],[1346,198],[1425,420],[1133,420],[988,425],[943,446],[838,423]]];
function bez(a,b,c,d,k){return (1-k)**3*a+3*(1-k)**2*k*b+3*(1-k)*k*k*c+k**3*d}
function path(p,u,dy,offset){
 let j=u<.59?0:3,k=j?(u-.59)/.41:u/.59;
 return [bez(p[j][0],p[j+1][0],p[j+2][0],p[j+3][0],k),bez(p[j][1],p[j+1][1],p[j+2][1],p[j+3][1],k)+dy*u*u+offset*(1-u)]
}
let reward=$('#reward');
function frame(){
 requestAnimationFrame(frame);
 if(document.hidden||!ready||document.body.classList.contains("battling"))return;
 let t=(Date.now()-state.start)/1000,k=t%1,dy=-9.2*sin(t*1.57-.6),pulse=Math.exp(-k*6);
 render(t);
 fx.clearRect(0,0,W,H);fx.globalCompositeOperation='lighter';
 for(let side=0;side<2;side++){
 let p=paths[side];
 for(let j=0;j<3;j++){
 let u=(k+j/3)%1,off=j?28*sin(t*3+j+side):0;
 for(let m=16;m>=0;m--){let f=u-m*.009;if(f<0)continue;
 let [x,y]=path(p,f,dy,off);
 glow(x,y,(j?7:16)*(1-m/22),aqua,(1-m/17)*min(1,f*6)*.54)}
 let [x,y]=path(p,u,dy,off);star(x,y,j?5:13,min(1,u*7),aqua)
 }
 }
 glow(838,423+dy,50+pulse*105,aqua,.56+pulse*.44);
 star(838,423+dy,21+pulse*29,.98,aqua);
 fx.globalAlpha=.55*(1-k)**3;fx.strokeStyle='#aefff1';fx.lineWidth=2;fx.beginPath();fx.arc(838,423+dy,11+k*102,0,TAU);fx.stroke();
 let focus=(performance.now()-pulseAt)/1250;
 if(focus<1){
 for(let n=0;n<36;n++){
 let angle=n*2.4+focus*2,radius=(1-focus)**1.7*(150+n%7*51);
 let x=838+cos(angle)*radius,y=423+dy+sin(angle)*radius*.6;
 star(x,y,7+n%3*3,sin(focus*PI),n%2?amber:aqua)}
 glow(838,423+dy,220,amber,Math.pow(sin(focus*PI),4)*.53);
 fx.strokeStyle='#fff5aa';fx.globalAlpha=.8*(1-focus);fx.lineWidth=2.4;fx.beginPath();fx.ellipse(837,656,660*focus,119*focus,0,0,TAU);fx.stroke()
 }
 for(let i=0;i<3;i++){
 let age=(t*.35+i/3)%1;fx.beginPath();fx.strokeStyle='#80fff3';fx.lineWidth=2;
 fx.ellipse(837,655-42*age,454+age*212,65+age*62,0,0,Math.PI);
 fx.globalAlpha=.49*sin(age*PI);fx.stroke()
 }
 for(let i=0;i<54;i++){
 let age=(t*.21+i*.618)%1,angle=i*2.4+t*.42;
 let x=837+cos(angle)*(215+i%11*33)*(1-age*.55),y=650-age*(380+i%7*40);
 glow(x,y,4+5*(i%4)/3,i%3?amber:aqua,.88*sin(age*PI))}
 for(let i=0;i<14;i++){
 let a=i*TAU/14+t*.37;
 star(837+cos(a)*680,662+sin(a)*117,6+4*sin(t*2+i),.8,amber);
 let b=t*.14+i*TAU/14;
 if(sin(b)<-.22||abs(cos(b))>.88)glow(836+cos(b)*277,201+sin(b)*272,10,amber,.78)}
 for(let i=0;i<2;i++)glow(i?1604:51,426,73+sin(t*4+i)*6,amber,.24);
 fx.globalAlpha=1;fx.globalCompositeOperation='source-over';
 for(let i=0;i<11;i++){
 let p=(t*(.056+i*.0029)+i*.618)%1;
 let x=(i%2?1220:40)+(i*137%290)+p*154+88*sin(8*p+i),y=-30+795*p;
 fx.save();fx.translate(x,y);fx.rotate(i+5*p+sin(p*15));fx.scale(.68+.34*cos(i*3+t*3),1);
 fx.globalAlpha=.85*sin(PI*p);fx.fillStyle=i%3?'#ed682b':'#af2614';fx.beginPath();
 fx.moveTo(-13,0);fx.quadraticCurveTo(-5,11,12,0);fx.quadraticCurveTo(0,-10,-13,0);fx.fill();
 fx.strokeStyle='#ffc270';fx.lineWidth=.9;fx.beginPath();fx.moveTo(-15,1);fx.lineTo(7,0);fx.stroke();fx.restore()
 }
 reward.style.opacity=.32+.68*min(1,k*8,(1-k)*5);
 reward.style.transform='translateY('+(-k*28)+'px) rotate(-7deg) scale('+(1+.11*pulse)+')'
}
requestAnimationFrame(frame)
})();
