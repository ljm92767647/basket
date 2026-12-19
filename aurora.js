// Draw only outside the permanent gold bezel, behind the trophy.
(() => {
  const cup = document.querySelector('#cup');
  if (!cup) return;
  const frame = cup.querySelector('image');
  const defs = cup.querySelector('defs');
  function svg(parent, tag, attrs = {}) {
    const el = document.createElementNS(cup.namespaceURI, tag);
    for (const [k,v] of Object.entries(attrs)) el.setAttribute(k,v);
    parent.append(el);
    return el;
  }
  const clip = svg(defs,'clipPath',{id:'gold-bezel'});
  svg(clip,'circle',{cx:958,cy:544,r:447});
  const sky = svg(cup,'g',{transform:'translate(958 544)','pointer-events':'none'});
  cup.insertBefore(sky,frame);
  const {sin,cos,PI} = Math;
  const point = (a,r) => [cos(a)*r,sin(a)*r];
  const gold = ['#925321','#edaa47','#fff0aa','#b37132','#fbd47a','#7b431a'];
  const arcs = [0,1,2].map(i=>{
    const id='silk-'+i;
    const grad=svg(defs,'linearGradient',{id,gradientUnits:'userSpaceOnUse'});
    gold.forEach((color,j)=>svg(grad,'stop',{offset:j/5,'stop-color':color}));
    const group=svg(sky,'g',{fill:'url(#'+id+')'});
    return {grad,group,veil:svg(group,'path',{opacity:.12}),band:svg(group,'path'),
      edge:svg(group,'path',{fill:'none',stroke:'#fff2bb','stroke-width':1.3,opacity:.68}),
      thread:svg(group,'path',{opacity:.6})};
  });
  const glow=svg(defs,'radialGradient',{id:'star-haze'});
  ['#fffbd9','#ffc867','#ffac44'].forEach((color,j)=>svg(glow,'stop',{
    offset:[0,.23,1][j],'stop-color':color,'stop-opacity':[1,.44,0][j]}));
  const stars=Array.from({length:36},(_,i)=>{
    const group=svg(sky,'g');
    svg(group,'circle',{r:10,fill:'url(#star-haze)'});
    svg(group,'circle',{r:2.25,fill:'#fff6d8'});
    if(i%7===0) svg(group,'path',{d:'M0-10L1 0 0 10-1 0ZM-7 0L0-1 7 0 0 1Z',fill:'#fff5cf'});
    return group;
  });
  function render(t) {
    arcs.forEach(({grad,group,veil,band,edge,thread},i)=>{
      const cycle=t/(13+i*1.4)+[.46,.57,.04][i];
      const n=Math.floor(cycle), u=cycle-n;
      const rise=sin(PI*u)**1.4;
      group.setAttribute('opacity',Math.min(1,rise*2.4));
      if(rise<.02)return;
      const center=[3.68,.73,2.1][i]+n*2.39+.55*(u-.5)+.13*sin(t*.62+i);
      const span=.69+.69*rise+.12*sin(t*.53+i);
      const [x1,y1]=point(center-span,455),[x2,y2]=point(center+span,455);
      for(const [k,v] of Object.entries({x1,y1,x2,y2}))grad.setAttribute(k,v);
      const lines=[[],[],[],[],[]];
      for(let j=0;j<=64;j++){
        const f=j/64,a=center+(2*f-1)*span;
        const s=sin(PI*f);
        const lift=rise*s*(75+15*sin(6*f+t*.72+i)+8*cos(10*f-t*.55));
        const r=435+lift;
        const w=s*rise*(7+4*sin(7*f-t*.8+i));
        [r,r-w,442,r+lift*.19,r+lift*.19-w*.19].forEach((radius,k)=>{
          lines[k].push(point(a,radius).map(v=>v.toFixed(2)).join(','));
        });
      }
      const ribbon=(a,b)=>'M'+lines[a].join(' ')+' L'+lines[b].reverse().join(' ')+'Z';
      veil.setAttribute('d',ribbon(0,2));
      band.setAttribute('d',ribbon(0,1));
      edge.setAttribute('d','M'+lines[0].join(' '));
      thread.setAttribute('d',ribbon(3,4));
    });
    stars.forEach((star,i)=>{
      const a=i*2.4+t*(.115+.055*sin(i*7));
      const r=473+18*sin(t*.48+i*4)+12*cos(3*a-t*.27);
      const scale=(i%7===0?1.33:.62+.31*sin(i*13))*(.84+.16*sin(t*2+i));
      star.setAttribute('transform','translate('+point(a,r)+') scale('+scale+')');
      star.setAttribute('opacity',.56+.36*sin(i*5+t*(1.12+.38*cos(i))));
    });
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let next=0,last=0,time=0;
  function tick(now){
    next=requestAnimationFrame(tick);
    if(now-last<32)return;
    time+=Math.min(70,now-last)/1000;
    last=now;
    render(time);
  }
  function sync(){
    cancelAnimationFrame(next);
    sky.style.display=reduced.matches?'none':'';
    if(reduced.matches)frame.removeAttribute('clip-path');
    else {
      frame.setAttribute('clip-path','url(#gold-bezel)');
      if(!document.hidden && document.body.dataset.view==='home')next=requestAnimationFrame(tick);
    }
  }
  new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['data-view']});
  reduced.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  sync();
})();
