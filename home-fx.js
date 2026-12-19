/* 배경 모션: ① 코트 라인(그려짐→유지→같은 방향으로 지워짐→잠시 뒤 다시) ③ 패턴 빛 스윕
   - body 에 고정 레이어로 한 번만 붙여 모든 화면에서 내용 뒤에 계속 보이고, 화면 이동 때 다시 시작하지 않는다
   - 크기가 바뀌어 코트를 다시 그려도 페이지 시작 시각 기준으로 같은 위상에서 이어진다 */
(function(){
  var NS='http://www.w3.org/2000/svg', T0=performance.now(), lastKey='', geo=null, sweepAnim=[];
  var CYCLE=26, LAGS=[0,.35,.7,1.05,1.4,1.75,2.1,2.4,2.7];
  function circ(x,y,r){return 'M'+(x-r)+' '+y+'a'+r+' '+r+' 0 1 0 '+(2*r)+' 0a'+r+' '+r+' 0 1 0 '+(-2*r)+' 0';}
  function f(n){return Math.round(n*10)/10;}
  function paths(cx,cy,R,W,H){
    // 실제 코트 비율(ft): 반코트 47 · 골대 중심 5.25 · 3점 23.75 · 페인트존 16×19
    // 자유투 서클 r6(중심=자유투 라인) · 골밑 반원 r4(중심=골대) → 둘은 3.75ft 떨어져 닿지 않음 · 백보드 4ft·폭 6 · 림 r0.75
    if(W>=H){
      var k=(W-cx)/47, hx=W-5.25*k, ftx=W-19*k, bb=W-4*k;
      return ['M'+f(cx)+' -20V'+f(H+20), circ(f(cx),f(cy),f(R*1.62)), circ(f(cx),f(cy),f(R*0.5)),
        'M'+f(hx)+' '+f(cy-23.75*k)+'A'+f(23.75*k)+' '+f(23.75*k)+' 0 0 0 '+f(hx)+' '+f(cy+23.75*k),
        'M'+f(W+2)+' '+f(cy-8*k)+'H'+f(ftx)+'V'+f(cy+8*k)+'H'+f(W+2),
        circ(f(ftx),f(cy),f(6*k)),
        'M'+f(hx)+' '+f(cy-4*k)+'A'+f(4*k)+' '+f(4*k)+' 0 0 0 '+f(hx)+' '+f(cy+4*k),
        'M'+f(bb)+' '+f(cy-3*k)+'V'+f(cy+3*k),
        circ(f(hx),f(cy),f(.75*k))];
    }
    var k2=(H-cy)/47, hy=H-5.25*k2, fty=H-19*k2, bb2=H-4*k2;
    return ['M-20 '+f(cy)+'H'+f(W+20), circ(f(cx),f(cy),f(R*1.62)), circ(f(cx),f(cy),f(R*0.5)),
      'M'+f(cx-23.75*k2)+' '+f(hy)+'A'+f(23.75*k2)+' '+f(23.75*k2)+' 0 0 1 '+f(cx+23.75*k2)+' '+f(hy),
      'M'+f(cx-8*k2)+' '+f(H+2)+'V'+f(fty)+'H'+f(cx+8*k2)+'V'+f(H+2),
      circ(f(cx),f(fty),f(6*k2)),
      'M'+f(cx-4*k2)+' '+f(hy)+'A'+f(4*k2)+' '+f(4*k2)+' 0 0 1 '+f(cx+4*k2)+' '+f(hy),
      'M'+f(cx-3*k2)+' '+f(bb2)+'H'+f(cx+3*k2),
      circ(f(cx),f(hy),f(.75*k2))];
  }
  /* 트로피 링 위치 측정 — 시작 화면이 숨어 있으면 같은 프레임 안에서 잠깐 펼쳐 재고 되돌린다(화면에는 안 보임) */
  function measure(){
    var home=document.getElementById('home'), cup=document.getElementById('cup');
    if(!home||!cup)return null;
    var wasHidden=home.hidden;
    if(wasHidden){home.style.visibility='hidden';home.hidden=false;}
    var r=cup.getBoundingClientRect();
    if(wasHidden){home.hidden=true;home.style.visibility='';}
    if(!r.width)return null;
    var s=r.width/1106; return {cx:r.left+(958-405)*s, cy:r.top+(544+140)*s, R:443*s};
  }
  function court(){
    var W=innerWidth, H=innerHeight, g=measure()||geo; if(!g)return false; geo=g;
    var key=[W,H,Math.round(g.cx),Math.round(g.cy),Math.round(g.R)].join(',');
    if(key===lastKey)return true; lastKey=key;
    var svg=document.querySelector('.fx-court');
    if(!svg){svg=document.createElementNS(NS,'svg');svg.setAttribute('class','fx-court');svg.setAttribute('aria-hidden','true');document.body.insertBefore(svg,document.body.firstChild);}
    svg.setAttribute('viewBox','0 0 '+W+' '+H);
    var t=-(performance.now()-T0)/1000;
    svg.style.setProperty('--t0',t.toFixed(3)+'s');
    svg.innerHTML=paths(g.cx,g.cy,g.R,W,H).map(function(p,i){
      return '<path class="ln" pathLength="1" style="--lag:'+LAGS[i].toFixed(2)+'s" d="'+p+'"/>';}).join('');
    return true;
  }
  /* 빛 스윕: 화면 폭과 상관없이 같은 속도(모바일 기준 약 124px/초)로 지나가게 px 단위로 움직인다 */
  function sweep(){
    var W=innerWidth, el=document.querySelector('.fx-sweep');
    if(!el){el=document.createElement('div');el.className='fx-sweep';el.setAttribute('aria-hidden','true');
      el.innerHTML='<i class="pat"></i><i class="glow"></i>';document.body.insertBefore(el,document.body.firstChild);}
    var bw=Math.min(Math.max(.27*W,105),170), msz=2*W+2*bw, from=W-msz/2+bw*2.2, to=-msz/2-bw*1.2;
    // 띠 중심 = (msz/2 + 위치) : 위치 from → 오른쪽 밖, to → 왼쪽 밖. 왼쪽에서 오른쪽으로 가도록 반대로 진행
    var a=to, b=from, travel=Math.abs(b-a)/124*1000, idle=2700, total=travel+idle;
    el.style.setProperty('--bw',bw.toFixed(1)+'px'); el.style.setProperty('--msz',msz.toFixed(1)+'px');
    el.style.setProperty('--m0',a.toFixed(1)+'px');
    var phase=sweepAnim.length?(sweepAnim[0].currentTime||0)/ (sweepAnim[0].effect.getTiming().duration||1):((performance.now()-T0)/total);
    sweepAnim.forEach(function(x){x.cancel();}); sweepAnim=[];
    if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
    el.querySelectorAll('i').forEach(function(i){
      var k=[{offset:0,maskPosition:a+'px 0',webkitMaskPosition:a+'px 0',easing:'cubic-bezier(.45,0,.55,1)'},
             {offset:travel/total,maskPosition:b+'px 0',webkitMaskPosition:b+'px 0'},
             {offset:1,maskPosition:b+'px 0',webkitMaskPosition:b+'px 0'}];
      var an=i.animate(k,{duration:total,iterations:Infinity});
      an.currentTime=(phase%1)*total; sweepAnim.push(an);
    });
  }
  var tm; function relayout(){clearTimeout(tm);tm=setTimeout(function(){court();sweep();},150);}
  function boot(){
    sweep();
    var tries=0;(function wait(){ if(!court()&&tries++<100)setTimeout(wait,50); })();
    addEventListener('resize',relayout); addEventListener('orientationchange',relayout);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
