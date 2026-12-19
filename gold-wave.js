(() => {
  const cup = document.querySelector('#cup');
  if (!cup) return;
  const frame = cup.querySelector('image');
  const defs = cup.querySelector('defs');
  function add(parent, name, attrs = {}) {
    const el = document.createElementNS(cup.namespaceURI, name);
    for (const [key,value] of Object.entries(attrs)) el.setAttribute(key,value);
    parent.append(el);
    return el;
  }
  // Fade the moving strands out behind the untouched photographic frame.
  const fade=add(defs,'radialGradient',{id:'outer-fade',gradientUnits:'userSpaceOnUse',cx:0,cy:0,r:550});
  for(const [radius,color] of [[459,'black'],[491,'#555'],[521,'white']])
    add(fade,'stop',{offset:radius/550,'stop-color':color});
  const mask=add(defs,'mask',{id:'outer-only',maskUnits:'userSpaceOnUse',x:-610,y:-610,width:1220,height:1220});
  add(mask,'circle',{r:605,fill:'url(#outer-fade)'});
  const halo = add(cup,'g',{transform:'translate(958 544)','pointer-events':'none'});
  cup.insertBefore(halo,frame);
  const {sin,cos,PI} = Math;
  const waves=add(halo,'g',{mask:'url(#outer-only)'});
  const strands = [];
  for(let i=0;i<6;i++) {
    strands.push(add(defs,'path',{id:'gold-wave-'+i}));
  }
  // Translucent strokes build a soft broad falloff around a narrow warm core.
  for(const [width,color,alpha] of [[66,'#ff9a25',.018],[44,'#ffa427',.032],
    [30,'#ffab36',.05],[19,'#ffb13c',.09],[11,'#ffc653',.16],
    [6,'#ffd477',.25],[2.7,'#fff5c8',.55]]) {
    const layer=add(waves,'g',{fill:'none',stroke:color,'stroke-width':width});
    strands.forEach((path,i)=>add(layer,'use',{href:'#'+path.id,opacity:alpha*(i===0?1.35:i===5?.91:.48)}));
  }
  const flare=add(defs,'radialGradient',{id:'gold-star'});
  for(const [offset,color,opacity] of [[0,'#fffbe9',1],[.16,'#ffdf97',.84],[.4,'#ffba47',.26],[1,'#ffa01a',0]])
    add(flare,'stop',{offset,'stop-color':color,'stop-opacity':opacity});
  const stars=Array.from({length:26},(_,i)=>{
    const g=add(halo,'g');
    add(g,'circle',{r:8,fill:'url(#gold-star)'});
    add(g,'circle',{r:1.8,fill:'#fff9d9'});
    return g;
  });
  function draw(t) {
    const spread=.5+.5*cos(t*.79);
    strands.forEach((path,i)=>{
      const k=i/5;
      let d='';
      for(let j=0;j<128;j++){
        const a=2*PI*j/128;
        const oval=cos(2*a-t*.59);
        const fold=sin(3*a+t*.77+k*.85);
        const r=474+4*k+spread*(24*oval+11*sin(a+t*.5)
          +k*(37+36*fold+8*cos(4*a-t*.48)));
        d+=(j?'L':'M')+(r*cos(a)).toFixed(1)+' '+(r*sin(a)).toFixed(1);
      }
      path.setAttribute('d',d+'Z');
    });
    stars.forEach((star,i)=>{
      const cycle=t/(3.8+1.6*sin(i*4))+i*.618;
      const phase=cycle%1, n=Math.floor(cycle);
      const a=i*2.4+n*1.83+.034*phase*sin(i+1);
      const r=539+23*sin(17*i+5*n)+7*phase;
      const light=sin(PI*phase)**3;
      const size=(.86+.21*cos(i*7))*(.68+.45*light);
      star.setAttribute('transform','translate('+r*cos(a)+' '+r*sin(a)+') scale('+size+')');
      star.setAttribute('opacity',light);
    });
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let id,last=0,time=0;
  function tick(now){
    id=requestAnimationFrame(tick);
    if(now-last<32)return;
    time+=Math.min(70,now-last)/1000;
    last=now;
    draw(time);
  }
  function sync(){
    cancelAnimationFrame(id);
    halo.style.display=reduced.matches?'none':'';
    if(!reduced.matches && !document.hidden && document.body.dataset.view==='home')id=requestAnimationFrame(tick);
  }
  new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['data-view']});
  reduced.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  sync();
})();
