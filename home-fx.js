/* 배경 모션: 떠도는 패턴 빛 (스탬프 덩어리)
   - body 에 고정 레이어로 한 번만 붙여 모든 화면에서 내용 뒤에 계속 보이고, 화면 이동 때 다시 시작하지 않는다
   - 빛 모양은 원 하나가 아니라 크고 작은 원 수십 개를 무작위로 겹쳐 찍은 불규칙한 덩어리(매번 새로 만듦)
   - 덩어리가 작게 서서히 생겨나 → 점점 커지며 배경의 40~65% 정도를 덮고 → 무작위 방향으로 화면을 지나 → 밖으로 빠지며 사라진다
   - 앞의 빛이 거의 빠질 때쯤 다른 곳·다른 방향에서 다음 빛이 시작해 빈 시간이 아주 짧다
     · 웹(PC): 한 번 지나가는 데 8~10s
     · 모바일: 7~8.5s */
(function(){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var MOBILE='(max-aspect-ratio:1/1),(max-width:860px)', pool=[], k=0, timer, lastAng=null;
  function R(a,b){return a+Math.random()*(b-a);}
  function cfg(){ return matchMedia(MOBILE).matches ? {life:[7000,8500],next:[.42,.5]} : {life:[8000,10000],next:[.55,.65]}; }

  // 불규칙한 스탬프 덩어리 마스크(흰색=빛). 채움 비율(fill)을 함께 돌려준다
  function stamp(){
    var S=256, c=document.createElement('canvas'); c.width=c.height=S; var g=c.getContext('2d');
    var x=S/2, y=S/2, n=Math.round(R(26,40)), heading=R(0,6.283);
    for(var i=0;i<n;i++){
      var r=S*R(.07,.19);
      var gr=g.createRadialGradient(x,y,0,x,y,r); gr.addColorStop(0,'rgba(255,255,255,.95)'); gr.addColorStop(.55,'rgba(255,255,255,.7)'); gr.addColorStop(1,'rgba(255,255,255,0)');
      g.fillStyle=gr; g.beginPath(); g.arc(x,y,r,0,6.283); g.fill();
      heading+=R(-1.6,1.6); var step=S*R(.05,.14);           // 무작위로 굽이치며 찍기
      x+=Math.cos(heading)*step; y+=Math.sin(heading)*step;
      var m=S*.2; if(x<m||x>S-m||y<m||y>S-m){ x=S/2+R(-.18,.18)*S; y=S/2+R(-.18,.18)*S; }
      if(Math.random()<.18){ x=S*R(.25,.75); y=S*R(.25,.75); } // 가끔 떨어진 곳에도 찍기
    }
    var d=g.getImageData(0,0,S,S).data, on=0; for(var p=3;p<d.length;p+=4) if(d[p]>110) on++;
    return {url:c.toDataURL(), fill:on/(S*S)};
  }

  function spawn(){
    var c=cfg(), W=innerWidth, H=innerHeight, b=pool[k++%pool.length];
    b.getAnimations().forEach(function(a){a.cancel();});
    var st=stamp(); b.style.webkitMaskImage=b.style.maskImage='url('+st.url+')';
    // 최종 덩어리 크기: 화면의 40~65% 를 덮도록
    var cover=R(.4,.65), area=cover*W*H/Math.max(st.fill,.25), asp=(W/H)*R(.75,1.3);
    var BW=Math.sqrt(area*asp), BH=area/BW;
    // 방향은 완전 무작위(직전과 비슷한 방향만 피함). 시작점은 진행 방향의 뒤쪽 화면 안
    var ang; do{ang=R(0,6.283);}while(lastAng!==null&&Math.abs(Math.atan2(Math.sin(ang-lastAng),Math.cos(ang-lastAng)))<.7); lastAng=ang;
    var ux=Math.cos(ang), uy=Math.sin(ang), px=-uy, py=ux;
    var back=R(.12,.32), side=R(-.25,.25);
    var sx=W/2-ux*back*W+px*side*W, sy=H/2-uy*back*H+py*side*H;
    var reach=(Math.abs(ux)*(W+BW)+Math.abs(uy)*(H+BH))/2;     // 화면 밖으로 완전히 빠지는 거리
    var dist=reach+Math.hypot(sx-W/2,sy-H/2)+20, ex=sx+ux*dist, ey=sy+uy*dist, bend=R(-.2,.2)*dist;
    var life=R(c.life[0],c.life[1]), s0=R(.12,.2);
    var T=[0,.1,.22,.36,.5,.64,.78,.9,1], OP=[0,.6,.9,1,1,1,.95,.75,.4];
    var frames=T.map(function(t,i){
      var m=t<.08?0:Math.pow((t-.08)/.92,1.15);                 // 처음엔 제자리에서 커지다 점점 이동
      var cx=sx+(ex-sx)*m+px*bend*4*m*(1-m), cy=sy+(ey-sy)*m+py*bend*4*m*(1-m);
      var gs=s0+(1-s0)*(1-Math.pow(1-Math.min(t/.45,1),2)), w=BW*gs, h=BH*gs;
      var pos=(cx-w/2).toFixed(1)+'px '+(cy-h/2).toFixed(1)+'px', sz=w.toFixed(1)+'px '+h.toFixed(1)+'px';
      return {offset:t,opacity:OP[i],maskPosition:pos,webkitMaskPosition:pos,maskSize:sz,webkitMaskSize:sz};
    });
    frames[frames.length-1].opacity=0;
    b.animate(frames,{duration:life,easing:'linear'});
    clearTimeout(timer); timer=setTimeout(spawn,life*R(c.next[0],c.next[1]));
  }
  function boot(){
    var el=document.createElement('div');el.className='fx-sweep';el.setAttribute('aria-hidden','true');
    for(var i=0;i<2;i++){var b=document.createElement('i');el.appendChild(b);pool.push(b);}
    document.body.insertBefore(el,document.body.firstChild);
    spawn();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
