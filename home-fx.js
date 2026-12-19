/* 배경 모션: 흐르는 빛
   - body 에 고정 레이어로 한 번만 붙여 모든 화면에서 내용 뒤에 계속 보이고, 화면 이동 때 다시 시작하지 않는다
   - 가장자리가 완전히 번지는 큰 빛 무리 여러 개가 각자 무작위 위치에서 서서히 생겨나
     천천히 커지고 늘어나며(가로세로 비율이 계속 변함) 무작위 방향으로 화면을 가로질러 흐르다 서서히 사라진다
   - 빛 무리들이 시간차로 겹쳐 흐르기 때문에 빛 영역은 원이 아니라 계속 모양이 바뀌는 불규칙한 형태가 되고,
     전체가 어두워지는 틈 없이 배경의 절반 안팎이 늘 은은하게 살아 있다
   - 밝기는 예전 대각선 스윕과 같은 수준(무늬 30%, 금빛 9%), 움직임은 느리고 매끈하게
     · 웹(PC): 빛 무리 하나가 흐르는 시간 16~20s
     · 모바일: 13~16s */
(function(){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var MOBILE='(max-aspect-ratio:1/1),(max-width:860px)', PEAK=.3, pool=[], k=0, timer, lastAng=null;
  function R(a,b){return a+Math.random()*(b-a);}
  function cfg(){ return matchMedia(MOBILE).matches ? {life:[13000,16000],every:.36,d:[.75,1.05]} : {life:[16000,20000],every:.34,d:[.5,.72]}; }
  function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;}
  function spawn(){
    var c=cfg(), W=innerWidth, H=innerHeight, L=Math.max(W,H), b=pool[k++%pool.length];
    b.getAnimations().forEach(function(a){a.cancel();});
    var ang; do{ang=R(0,6.283);}while(lastAng!==null&&Math.abs(Math.atan2(Math.sin(ang-lastAng),Math.cos(ang-lastAng)))<.8); lastAng=ang;
    var ux=Math.cos(ang), uy=Math.sin(ang), px=-uy, py=ux;
    var dist=Math.hypot(W,H)*R(.75,1.05);
    // 흐름의 중간 지점을 먼저 정한다. 웹(가로 화면)은 트로피가 있는 왼쪽보다 비어 있는 오른쪽을 지나는 빛이 더 많도록
    var mob=matchMedia(MOBILE).matches, mx=mob?R(.2,.8):(Math.random()<.72?R(.5,.92):R(.15,.6)), my=R(.2,.8);
    var sx=mx*W-ux*dist*.5, sy=my*H-uy*dist*.5;
    var bend=R(-.3,.3)*dist, wob=R(.04,.08)*L, ph=R(0,6.283);
    var D=R(c.d[0],c.d[1])*L, life=R(c.life[0],c.life[1]);
    var a0=R(.6,1.6), a1=R(.6,1.7), a2=R(.6,1.6);                  // 가로세로 비율이 흐르며 변함
    var N=14, frames=[];
    for(var i=0;i<=N;i++){
      var t=i/N, m=ease(t)*.85+t*.15;
      var cx=sx+ux*dist*m+px*(bend*4*m*(1-m))+Math.sin(ph+t*5.2)*wob, cy=sy+uy*dist*m+py*(bend*4*m*(1-m))+Math.cos(ph+t*4.3)*wob;
      var grow=.35+.65*Math.sin(Math.min(t/.55,1)*Math.PI/2), ar=t<.5?a0+(a1-a0)*t*2:a1+(a2-a1)*(t-.5)*2;
      var w=D*grow*Math.sqrt(ar), h=D*grow/Math.sqrt(ar);
      var e=Math.min(t/.28,1,(1-t)/.3), op=PEAK*e*e*(3-2*e);        // 0 에서 서서히 → 오래 머무름 → 서서히 0
      var pos=(cx-w/2).toFixed(1)+'px '+(cy-h/2).toFixed(1)+'px', sz=w.toFixed(1)+'px '+h.toFixed(1)+'px';
      frames.push({offset:t,opacity:op,maskPosition:pos,webkitMaskPosition:pos,maskSize:sz,webkitMaskSize:sz});
    }
    b.animate(frames,{duration:life,easing:'linear'});
    clearTimeout(timer); timer=setTimeout(spawn,life*c.every*R(.85,1.15));
  }
  function boot(){
    var el=document.createElement('div');el.className='fx-sweep';el.setAttribute('aria-hidden','true');
    for(var i=0;i<4;i++){var b=document.createElement('i');el.appendChild(b);pool.push(b);}
    document.body.insertBefore(el,document.body.firstChild);
    spawn(); setTimeout(spawn,1800);                                 // 첫 화면도 두 무리가 겹치며 서서히 시작
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
