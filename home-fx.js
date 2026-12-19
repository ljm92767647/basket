/* 배경 모션: 흐르는 빛
   - body 에 고정 레이어로 한 번만 붙여 모든 화면에서 내용 뒤에 계속 보이고, 화면 이동 때 다시 시작하지 않는다
   - 빛 하나의 일생: 화면 안 무작위 자리에서 서서히 생겨나 커지며 → 한 방향으로 천천히 흘러가 → 그 방향 화면 밖으로 완전히 빠져나가며 사라진다
     (화면 한가운데서 꺼지거나 방향을 바꾸지 않는다)
   - 앞의 빛이 화면 밖으로 완전히 빠져나간 뒤 0.15초 동안 빛이 없다가, 떨어진 다른 무작위 자리에서 다른 방향으로 다음 빛이 생겨난다
   - 가장자리가 완전히 번지는 빛이 흐르며 가로세로 비율이 계속 변해 모양이 고정되지 않는다
   - 밝기는 처음 대각선 스윕과 같은 수준(무늬 30%, 금빛 9%)
   - 웹(가로 화면)은 비어 있는 오른쪽에서 생겨나는 빛이 더 많다
     · 흐르는 속도: 웹 초당 약 147px, 모바일 초당 약 98px */
(function(){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var MOBILE='(max-aspect-ratio:1/1),(max-width:860px)', PEAK=.3, pool=[], k=0, timer, lastAng=null;
  function R(a,b){return a+Math.random()*(b-a);}
  function cfg(){ return matchMedia(MOBILE).matches ? {speed:98,d:[.75,1.0],acc:900,exit:3.2} : {speed:147,d:[.6,.8],acc:750,exit:4.0}; }
  function ease(t){return t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;}
  var last=null;                                   // 직전 빛의 시작점·끝점(다음 빛이 그 근처에서 나오지 않도록)
  function far(x,y,W,H){ if(!last)return true; var dg=Math.hypot(W,H);
    return Math.hypot(x-last.sx,y-last.sy)>.35*dg && Math.hypot(x-last.ex,y-last.ey)>.3*dg; }
  function spawn(){
    var c=cfg(), W=innerWidth, H=innerHeight, L=Math.max(W,H), mob=matchMedia(MOBILE).matches, b=pool[k++%pool.length];
    b.getAnimations().forEach(function(a){a.cancel();});
    var D=R(c.d[0],c.d[1])*L, a0=R(.6,1.6), a1=R(.6,1.7), a2=R(.6,1.6);
    var big=D*Math.sqrt(Math.max(a1,a2,1/Math.min(a1,a2)))/2;           // 다 커졌을 때 반지름(가장 긴 쪽)
    // 시작 자리: 화면 안 무작위(웹은 오른쪽 비중 ↑), 직전 빛과 떨어진 곳
    var sx,sy,tries=0;
    do{ sx=(mob?R(.15,.85):(Math.random()<.7?R(.5,.9):R(.12,.55)))*W; sy=R(.15,.85)*H; }while(!far(sx,sy,W,H)&&++tries<30);
    // 방향: 무작위, 직전 방향과 비슷하지 않게, 그리고 화면을 충분히 가로지르는 방향(가까운 가장자리로 바로 빠지지 않게)
    var dg=Math.hypot(W,H), ang, ux, uy, tx, ty, best=null; tries=0;
    do{ ang=R(0,6.283); ux=Math.cos(ang); uy=Math.sin(ang);
        tx=ux>1e-3?(W+big-sx)/ux:ux<-1e-3?(-big-sx)/ux:1e9; ty=uy>1e-3?(H+big-sy)/uy:uy<-1e-3?(-big-sy)/uy:1e9;
        var okDir=lastAng===null||Math.abs(Math.atan2(Math.sin(ang-lastAng),Math.cos(ang-lastAng)))>=.8, run=Math.min(tx,ty);
        if(okDir&&(!best||run>best.run))best={ang:ang,run:run};
    }while(!(okDir&&run>=(mob?.7:.6)*dg)&&++tries<40);
    if(!(okDir&&run>=(mob?.7:.6)*dg)){ang=best.ang;}
    lastAng=ang; ux=Math.cos(ang); uy=Math.sin(ang);
    var px=-uy, py=ux;
    tx=ux>1e-3?(W+big-sx)/ux:ux<-1e-3?(-big-sx)/ux:1e9; ty=uy>1e-3?(H+big-sy)/uy:uy<-1e-3?(-big-sy)/uy:1e9;
    var dist=Math.min(tx,ty)+big*.15, bend=R(-.12,.12)*dist, wob=R(.02,.04)*L, ph=R(0,6.283);
    // 시간표(ms): 제자리에서 서서히 생겨남 → 부드럽게 출발해 정해진 속도로 흐름 → 중심이 가장자리에 닿으면 크게 가속하며 빠져나가고,
    //              2/3 가 빠져나간 뒤에는 매우 빠르게 흐려져 사라짐
    // 생겨나는 구간: 흐르는 시간에 비례. 처음 10% 는 제자리에 머물며 생겨나고, 밝아지는 시간은 전체의 약 15%(예전 22% 의 2/3), 커지는 시간은 45%
    var base=Math.max(dist/c.speed*1000/0.9,6400), Th=.1*base, Ta=.22*base*2/3, Tg=.45*base;
    var v=c.speed/1000, Tacc=c.acc, Lf=Math.min(big*1.15,dist*.45), kx=c.exit;
    var dAcc=Math.min(v*Tacc/2,(dist-Lf)*.6), TaccR=2*dAcc/v, Tcr=(dist-Lf-dAcc)/v, Tf=2*Lf/(v+kx*v);
    var T1=Th+TaccR, T2=T1+Tcr;
    function S(ms){                                                     // 시작점에서부터 이동한 거리
      if(ms<=Th)return 0;                                              // 제자리에서 생겨남
      if(ms<=T1){var a=v/TaccR, w0=ms-Th;return .5*a*w0*w0;}
      if(ms<=T2)return dAcc+v*(ms-T1);
      var u=ms-T2, acc=(kx*v-v)/Tf; return dAcc+v*Tcr+v*u+.5*acc*u*u;
    }
    // 빠져나가는 구간에서 진행도 p(0→1)에 도달하는 시각. p=2/3 이후 매우 빠르게 흐려져 p=.8 에서 완전히 사라짐
    function TP(p){ var d=p*Lf, acc=(kx*v-v)/Tf; return T2+(-v+Math.sqrt(v*v+2*acc*d))/acc; }
    var T3=TP(2/3), life=TP(.8);
    var ex=sx+ux*dist, ey=sy+uy*dist; last={sx:sx,sy:sy,ex:ex,ey:ey};
    var times=[], q;
    for(q=0;q<=6;q++)times.push(Ta*q/6);
    times.push(Th);
    for(q=1;q<=6;q++)times.push(Ta+(Tg-Ta)*q/6);
    for(q=Tg+500;q<T2;q+=500)times.push(q);
    for(q=0;q<=6;q++)times.push(T2+(T3-T2)*q/6);
    for(q=1;q<=4;q++)times.push(T3+(life-T3)*q/4);
    times=times.sort(function(a,b){return a-b;}).filter(function(x,i,a){return x>=0&&x<=life&&(i===0||x>a[i-1]+1);});
    if(times[times.length-1]<life)times.push(life);
    var frames=times.map(function(ms){
      var t=ms/life, m=Math.min(S(ms)/dist,1);
      var cx=sx+ux*dist*m+px*(bend*4*m*(1-m))+Math.sin(ph+t*5.2)*wob*(1-m), cy=sy+uy*dist*m+py*(bend*4*m*(1-m))+Math.cos(ph+t*4.3)*wob*(1-m);
      var grow=.3+.7*Math.sin(Math.min(ms/Tg,1)*Math.PI/2), ar=t<.5?a0+(a1-a0)*t*2:a1+(a2-a1)*(t-.5)*2;
      var w=D*grow*Math.sqrt(ar), h=D*grow/Math.sqrt(ar);
      var ei=Math.min(ms/Ta,1), eo=ms<=T2?1:ms<=T3?1-.3*(ms-T2)/(T3-T2):.7*Math.pow(1-(ms-T3)/(life-T3),1.6), e=Math.min(ei*ei*(3-2*ei),eo);
      var pos=(cx-w/2).toFixed(1)+'px '+(cy-h/2).toFixed(1)+'px', sz=w.toFixed(1)+'px '+h.toFixed(1)+'px';
      return {offset:t,opacity:PEAK*e,maskPosition:pos,webkitMaskPosition:pos,maskSize:sz,webkitMaskSize:sz};
    });
    frames[0].offset=0; frames[frames.length-1].offset=1; frames[frames.length-1].opacity=0;
    b.animate(frames,{duration:life,easing:'linear'});
    clearTimeout(timer); timer=setTimeout(spawn,life+150);             // 완전히 빠져나간 뒤 0.15초 쉬고 다음 빛
  }
  function boot(){
    var el=document.createElement('div');el.className='fx-sweep';el.setAttribute('aria-hidden','true');
    for(var i=0;i<4;i++){var b=document.createElement('i');el.appendChild(b);pool.push(b);}
    document.body.insertBefore(el,document.body.firstChild);
    spawn();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
