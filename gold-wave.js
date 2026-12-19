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
  // Keep the original inner bezel and trophy in their own, untransformed layers.
  const bezel = add(defs,'clipPath',{id:'fixed-bezel'});
  add(bezel,'circle',{cx:958,cy:544,r:447});
  const halo = add(cup,'g',{transform:'translate(958 544)','pointer-events':'none'});
  cup.insertBefore(halo,frame);
  const {sin,cos,PI} = Math;
  const strands = [];
  for(let i=0;i<6;i++) {
    strands.push(add(defs,'path',{id:'gold-wave-'+i}));
  }
  // Translucent strokes build a soft broad falloff around a narrow warm core.
  for(const [width,color,alpha] of [[66,'#ff9a25',.018],[44,'#ffa427',.032],
    [30,'#ffab36',.05],[19,'#ffb13c',.09],[11,'#ffc653',.16],
    [6,'#ffd477',.25],[2.7,'#fff5c8',.55]]) {
    const layer=add(halo,'g',{fill:'none',stroke:color,'stroke-width':width});
    strands.forEach((path,i)=>add(layer,'use',{href:'#'+path.id,opacity:alpha*(i===0?1.35:i===5?.91:.48)}));
  }
  const flare=add(defs,'radialGradient',{id:'gold-star'});
  for(const [offset,color,opacity] of [[0,'#fffbe9',1],[.16,'#ffdf97',.84],[.4,'#ffba47',.26],[1,'#ffa01a',0]])
    add(flare,'stop',{offset,'stop-color':color,'stop-opacity':opacity});
  const stars=Array.from({length:26},(_,i)=>{
    const g=add(halo,'g');
    add(g,'circle',{r:13,fill:'url(#gold-star)'});
    add(g,'circle',{r:2.6,fill:'#fff9d9'});
    if(i%4===0)add(g,'path',{d:'M0-14Q1-1 10 0Q1 1 0 14Q-1 1-10 0Q-1-1 0-14',fill:'#fff6d2'});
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
        const r=466+4*k+spread*(19*oval+10*sin(a+t*.5)
          +k*(17+29*fold+8*cos(4*a-t*.48)));
        d+=(j?'L':'M')+(r*cos(a)).toFixed(1)+' '+(r*sin(a)).toFixed(1);
      }
      path.setAttribute('d',d+'Z');
    });
    stars.forEach((star,i)=>{
      const cycle=t/(3.8+1.6*sin(i*4))+i*.618;
      const phase=cycle%1, n=Math.floor(cycle);
      const a=i*2.4+n*1.83+.034*phase*sin(i+1);
      const r=491+34*sin(17*i+5*n)+7*phase;
      const light=sin(PI*phase)**3;
      const size=(i%4===0?1.12:.64+.25*cos(i*7))*(.68+.45*light);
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
    if(reduced.matches)frame.removeAttribute('clip-path');
    else {
      frame.setAttribute('clip-path','url(#fixed-bezel)');
      if(!document.hidden && document.body.dataset.view==='home')id=requestAnimationFrame(tick);
    }
  }
  new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['data-view']});
  reduced.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  sync();
})();
