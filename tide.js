(() => {
const stop=(colors)=>colors.map(([p,c,o=1])=>'<stop offset="'+p+'" stop-color="#'+c+'" stop-opacity="'+o+'"/>').join('');
const radial=(id,colors)=>'<radialGradient id="'+id+'">'+stop(colors)+'</radialGradient>';
// Smooth continuous falloff from a bright core through a broad, low amber halo.
function lamp(id,core,glow){
 const colors=Array.from({length:65},(_,i)=>{
  const r=i/64;
  const fade=Math.exp(-r*r*6);
  const hot=Math.exp(-r*r/(core*core));
  const mid=Math.exp(-r*r/(glow*glow));
  const rgb=[155+75*mid+25*hot,84+64*mid+83*hot,49+53*mid+86*hot];
  return [r,rgb.map(v=>Math.round(v).toString(16).padStart(2,'0')).join(''),(.37*fade+.39*mid+.24*hot)*(1-r**4)];
 });
 return radial(id,colors);
}
let defs=lamp('lamp-top',.086,.235)+lamp('lamp-foot',.17,.36)+
radial('shade',[[0,'090607',.95],[.46,'090607',.77],[1,'090607',0]])+

'<linearGradient id="wire">'+stop([[0,'a36b4a'],[.14,'ffd3a1'],[.32,'ad7256'],[.55,'edb086'],[.74,'f4c197'],[1,'bd7752']])+'</linearGradient>';
defs+='<linearGradient id="ridge">'+stop([[0,'cd9258'],[.17,'ffe3ae'],[.36,'bd8456'],[.62,'ffe9be'],[.84,'c58d5f'],[1,'ffdaa3']])+'</linearGradient>';
let lines='';
const {sin,cos,PI}=Math;
function path(i,t,far=false){
 const f=i/16;
 const y=x=>far? 697+i*5.4+81*cos(x*.0046-2.1+.47*sin(t+i*.085))+22*sin(x*.009-t+i*.12) : 665+f*216- (114+30*f)*cos(2*PI*(x/1840-.015)+.54*f+.42*sin(t+i*.28))
   + (42+14*f)*sin(x*.0048+t+i*.37)+16*cos(x*.007-2*t+i*.49);
 const dy=x=>(y(x+1)-y(x-1))/2;
 let d='M-64 '+y(-64).toFixed(2);
 for(let x=-64;x<1672;x+=180){
  d+=' C'+(x+60)+' '+(y(x)+60*dy(x)).toFixed(2)+' '+(x+120)+' '+(y(x+180)-60*dy(x+180)).toFixed(2)+' '+(x+180)+' '+y(x+180).toFixed(2);
 }
 return d;
}
for(let i=0;i<17;i++){
 const frames=Array.from({length:49},(_,j)=>path(i,2*PI*(j%48)/48));
 const id='strand'+i, period=10+i*.31+1.1*sin(i*1.8),width=3.6+i*.23;
 defs+='<path id="'+id+'" d="'+frames[0]+'"><animate attributeName="d" dur="'+period+'s" values="'+frames.join(';')+'" repeatCount="indefinite"/></path>';
 // A dark underside, a warm body and a narrow upper highlight share the same moving path.
 const use=(c,w,a,dy=0)=>'<use href="#'+id+'" transform="translate(0 '+dy+')" stroke="'+(c.startsWith('#')?c:'url(#'+c+')')+'" stroke-width="'+w+'" opacity="'+a+'"/>';
 lines+=use('wire',width*3,.024)+use('#080407',width*1.12,.66,width*.22)
   +use('wire',width,.27+.09*cos(i*2.5))+use('wire',width*.59,.35,-width*.1)
   +use('ridge',width*.21,.65,-width*.28);
 if(i%2===1 || i===0){
  const x=(i*397+90)%1640, l=170+40*sin(i), speed=6.8+i*.27;
  defs+='<linearGradient id="spark'+i+'" gradientUnits="userSpaceOnUse" x1="'+(x-l)+'" x2="'+(x+l)+'" y1="0" y2="0">'+stop([[0,'ff9447',0],[.2,'ffad67',.22],[.44,'ffcf89',.85],[.57,'fffbe0'],[.67,'ffcc8d',.88],[1,'ff9848',0]])+'<animateTransform attributeName="gradientTransform" type="translate" from="'+(-x-250)+' 0" to="'+(1922-x)+' 0" begin="-'+(speed*(x+250)/2172)+'s" dur="'+speed+'s" repeatCount="indefinite"/></linearGradient>';
  for(const [w,a] of [[30,.033],[17,.067],[9,.13],[5,.39],[2.6,1]])lines+=use('spark'+i,w,a);
 }
}
let back='',dust='';
for(let i=0;i<12;i++){
 const frames=Array.from({length:49},(_,j)=>path(i,2*PI*(j%48)/48,true));
 const id='far'+i;
 defs+='<path id="'+id+'" d="'+frames[0]+'"><animate attributeName="d" dur="'+(20+i*.37)+'s" values="'+frames.join(';')+'" repeatCount="indefinite"/></path>';
 for(const [w,a] of [[14,.013],[4,.038],[1.6,.092]])back+='<use href="#'+id+'" stroke="url(#wire)" stroke-width="'+w+'" opacity="'+a+'"/>';
}
defs+=radial('dust',[[0,'fffdf3'],[.1,'fff1cb',.95],[.21,'ffdc9c',.48],[.48,'ffb965',.13],[1,'ffb759',0]]);
let seed=1177;
const rand=()=>((seed=seed*16807%2147483647)/2147483647);
function mote(x,y,size,lower=false){
 const a=.47+rand()*.5;
 const dx=(6+8*sin(x))*cos(y),dy=8+6*cos(x);
 const drift='<animateTransform attributeName="transform" type="translate" values="0 0;'+dx+' '+(-dy)+';0 0;'+(-dx)+' '+dy+';0 0" dur="'+(23+7*sin(y))+'s" begin="-'+(x%17)+'s" repeatCount="indefinite" calcMode="spline" keySplines=".33 .52 .66 1;.33 0 .66 .48;.33 .52 .66 1;.33 0 .66 .48"/>';
 dust+='<g class="'+(lower?'low':'high')+'" transform="translate('+x+' '+y+')"><g opacity="'+a+'"><animate attributeName="opacity" values="'+a+';.17;'+a+'" dur="'+(3+rand()*6)+'s" begin="-'+rand()*6+'s" repeatCount="indefinite"/><g>'+drift+'<circle  r="'+size*6+'" fill="url(#dust)"/><circle  r="'+size*.67+'" fill="#fff4d1"/></g></g></g>';
}
for(let j=0;j<34;j++)mote(839+(rand()+rand()-1)*490,18+rand()**1.6*298,.52+rand()**3*2.15);
for(let j=0;j<135;j++){
 const x=rand()*1672;
 const y=718-111*cos(x*.00365+.27)+(rand()+rand()-1)*213;
 mote(x,y,.57+rand()**3*2.15,true);
}


const sky=document.createElementNS('http://www.w3.org/2000/svg','svg');
sky.id='gold-tide';
sky.setAttribute('aria-hidden','true');
sky.setAttribute('viewBox','0 0 1672 940');
sky.setAttribute('preserveAspectRatio','none');
sky.innerHTML='<defs>'+defs+'</defs><rect width="1672" height="940" fill="#100c0e"/>'+
 '<ellipse cx="839" cy="-15" rx="647" ry="535" fill="url(#lamp-top)"/>'+
 '<ellipse cx="250" cy="996" rx="652" ry="374" fill="url(#lamp-foot)"/>'+
 '<g id="tide-lines" fill="none">'+back+lines+'</g>'+dust+
 '<ellipse id="tide-shade" cx="1372" cy="789" rx="460" ry="253" fill="url(#shade)"/>';
document.body.prepend(sky);
const points=sky.querySelectorAll('.low,.high');
const linesGroup=sky.querySelector('#tide-lines');
const light=sky.querySelector('ellipse');
const base=sky.querySelectorAll('ellipse')[1];
function fit(){
 const ratio=sky.clientWidth/Math.max(1,sky.clientHeight);
 const portrait=Math.min(1,Math.max(0,(1.4-ratio)/.95));
 const scale=1-.39*portrait;
 const stretch=1672/(940*ratio);
 // Crop a shoulder of the wave at its natural aspect ratio on narrow screens.
 const sx=Math.max(1,scale*stretch);
 const ox=-(sx-1)*460;
 const oy=-105*portrait-160*Math.max(0,Math.min(1,(ratio-.5)/.5,(1.25-ratio)/.25));
 linesGroup.setAttribute('transform','translate('+ox+' '+oy+') scale('+sx+' '+scale+')');
 light.setAttribute('ry',535-267*portrait);
 light.setAttribute('rx',647+384*portrait);
 base.setAttribute('ry',374-94*portrait);
 base.setAttribute('rx',652+195*portrait);
 points.forEach(p=>{
  const y=p.transform.baseVal.getItem(0).matrix.f;
  const offset=p.classList.contains('low')?oy-y*(1-scale):-y*.42*portrait;
  const size=1-.36*portrait;
  p.firstElementChild.setAttribute('transform','translate(0 '+offset+') scale('+size*stretch+' '+size+')');
 });
}
new ResizeObserver(fit).observe(sky);
fit();
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
function motion(){if(reduce.matches)sky.pauseAnimations();else sky.unpauseAnimations()}
reduce.addEventListener('change',motion);
motion();
})();
