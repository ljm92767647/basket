/* 배경 모션: 떠도는 패턴 빛
   - body 에 고정 레이어로 한 번만 붙여 모든 화면에서 내용 뒤에 계속 보이고, 화면 이동 때 다시 시작하지 않는다
   - 빛 하나가 무작위 위치에서 작게 서서히 생겨나 → 점점 커지며 무작위 방향으로 화면 전체를 훑고 → 화면 밖으로 빠지며 사라진다
     경로는 살짝 휘고 빛 모양(가로세로 비율)도 조금씩 바뀌어 매번 다르게 지나간다
   - 앞의 빛이 거의 사라질 때쯤 다른 곳에서 다음 빛이 시작해 빈 시간이 아주 짧다
     · 웹(PC): 한 번 지나가는 데 4.2~5.4s
     · 모바일: 6~7.5s */
(function(){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var MOBILE='(max-aspect-ratio:1/1),(max-width:860px)', el, pool=[], k=0, timer, lastAng=null;
  function R(a,b){return a+Math.random()*(b-a);}
  function cfg(){ return matchMedia(MOBILE).matches
    ? {life:[6000,7500], next:[.86,.94], d0:.22, d1:[1.0,1.25]}
    : {life:[4200,5400], next:[.84,.92], d0:.14, d1:[.75,.95]}; }
  function spawn(){
    var c=cfg(), W=innerWidth, H=innerHeight, L=Math.max(W,H), b=pool[k++%pool.length];
    b.getAnimations().forEach(function(a){a.cancel();});
    // 시작점: 화면 안 무작위, 방향: 이전과 다른 무작위 방향(화면 중심 쪽을 지나도록 약간 끌어당김)
    var sx=R(.1,.9)*W, sy=R(.1,.9)*H, ang;
    do{ ang=Math.atan2(H/2-sy,W/2-sx)+R(-1.1,1.1); }while(lastAng!==null&&Math.abs(Math.atan2(Math.sin(ang-lastAng),Math.cos(ang-lastAng)))<.6);
    lastAng=ang;
    var dist=Math.hypot(W,H)*R(.95,1.2), ex=sx+Math.cos(ang)*dist, ey=sy+Math.sin(ang)*dist;
    var bend=R(-.25,.25)*dist, nx=-Math.sin(ang), ny=Math.cos(ang);           // 경로 휘어짐
    var D0=c.d0*L, D1=R(c.d1[0],c.d1[1])*L, ar0=R(.75,1.3), ar1=R(.7,1.4), life=R(c.life[0],c.life[1]);
    var steps=[0,.12,.28,.45,.62,.8,1], op=[0,.55,.95,1,.9,.5,0], frames=steps.map(function(t,i){
      var cx=sx+(ex-sx)*t+nx*bend*4*t*(1-t), cy=sy+(ey-sy)*t+ny*bend*4*t*(1-t);
      var g=1-Math.pow(1-Math.min(t/.7,1),2), d=D0+(D1-D0)*g, ar=ar0+(ar1-ar0)*t, w=d*ar, h=d/ar;
      var pos=(cx-w/2).toFixed(1)+'px '+(cy-h/2).toFixed(1)+'px', sz=w.toFixed(1)+'px '+h.toFixed(1)+'px';
      return {offset:t,opacity:op[i],maskPosition:pos,webkitMaskPosition:pos,maskSize:sz,webkitMaskSize:sz};
    });
    b.animate(frames,{duration:life,easing:'linear'});
    clearTimeout(timer); timer=setTimeout(spawn,life*R(c.next[0],c.next[1]));
  }
  function boot(){
    el=document.createElement('div');el.className='fx-sweep';el.setAttribute('aria-hidden','true');
    for(var i=0;i<2;i++){var b=document.createElement('i');el.appendChild(b);pool.push(b);}
    document.body.insertBefore(el,document.body.firstChild);
    spawn();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
