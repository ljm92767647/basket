/* 시작 화면 배경 모션: ① 코트 라인 + 빛 알갱이  ③ 패턴 빛 스윕 */
(function(){
  var NS='http://www.w3.org/2000/svg', lastKey='';
  function circ(x,y,r){return 'M'+(x-r)+' '+y+'a'+r+' '+r+' 0 1 0 '+(2*r)+' 0a'+r+' '+r+' 0 1 0 '+(-2*r)+' 0';}
  function f(n){return Math.round(n*10)/10;}
  function paths(cx,cy,R,W,H){
    // 실제 코트 비율(ft): 반코트 47 · 골대 중심은 베이스라인에서 5.25 · 3점 23.75 · 페인트존 폭 16·깊이 19
    // 자유투 서클 반지름 6(중심=자유투 라인) · 골밑 반원(제한구역) 반지름 4(중심=골대) · 백보드 4ft 지점 폭 6 · 림 반지름 0.75
    // → 자유투 서클 끝(베이스라인에서 13ft)과 골밑 반원 끝(9.25ft)은 3.75ft 떨어져 서로 닿지 않는다
    var d=[];
    if(W>=H){
      var k=(W-cx)/47, hx=W-5.25*k, ftx=W-19*k, bb=W-4*k;
      d=['M'+f(cx)+' -20V'+f(H+20), circ(f(cx),f(cy),f(R*1.62)), circ(f(cx),f(cy),f(R*0.5)),
         'M'+f(hx)+' '+f(cy-23.75*k)+'A'+f(23.75*k)+' '+f(23.75*k)+' 0 0 0 '+f(hx)+' '+f(cy+23.75*k),
         'M'+f(W+2)+' '+f(cy-8*k)+'H'+f(ftx)+'V'+f(cy+8*k)+'H'+f(W+2),
         circ(f(ftx),f(cy),f(6*k)),
         'M'+f(hx)+' '+f(cy-4*k)+'A'+f(4*k)+' '+f(4*k)+' 0 0 0 '+f(hx)+' '+f(cy+4*k),
         'M'+f(bb)+' '+f(cy-3*k)+'V'+f(cy+3*k),
         circ(f(hx),f(cy),f(.75*k))];
    }else{
      var k2=(H-cy)/47, hy=H-5.25*k2, fty=H-19*k2, bb2=H-4*k2;
      d=['M-20 '+f(cy)+'H'+f(W+20), circ(f(cx),f(cy),f(R*1.62)), circ(f(cx),f(cy),f(R*0.5)),
         'M'+f(cx-23.75*k2)+' '+f(hy)+'A'+f(23.75*k2)+' '+f(23.75*k2)+' 0 0 1 '+f(cx+23.75*k2)+' '+f(hy),
         'M'+f(cx-8*k2)+' '+f(H+2)+'V'+f(fty)+'H'+f(cx+8*k2)+'V'+f(H+2),
         circ(f(cx),f(fty),f(6*k2)),
         'M'+f(cx-4*k2)+' '+f(hy)+'A'+f(4*k2)+' '+f(4*k2)+' 0 0 1 '+f(cx+4*k2)+' '+f(hy),
         'M'+f(cx-3*k2)+' '+f(bb2)+'H'+f(cx+3*k2),
         circ(f(cx),f(hy),f(.75*k2))];
    }
    return d;
  }
  function build(){
    var home=document.getElementById('home'), cup=document.getElementById('cup');
    if(!home||!cup||home.hidden)return;
    var r=cup.getBoundingClientRect(), hr=home.getBoundingClientRect();
    if(!r.width)return;
    var W=hr.width||innerWidth, H=hr.height||innerHeight;
    var s=r.width/1106, cx=r.left-hr.left+(958-405)*s, cy=r.top-hr.top+(544+140)*s, R=443*s;
    var key=[Math.round(W),Math.round(H),Math.round(cx),Math.round(cy),Math.round(R)].join(',');
    if(key===lastKey)return; var first=!lastKey; lastKey=key;
    var old=home.querySelector('.fx-court'); if(old)old.remove();
    var svg=document.createElementNS(NS,'svg'); svg.setAttribute('class','fx-court');
    svg.setAttribute('viewBox','0 0 '+Math.round(W)+' '+Math.round(H)); svg.setAttribute('aria-hidden','true');
    var d=paths(cx,cy,R,W,H);
    var html='<defs><radialGradient id="fxg"><stop offset="0" stop-color="#fff6de"/><stop offset=".35" stop-color="#ffd690" stop-opacity=".55"/><stop offset="1" stop-color="#ffcf80" stop-opacity="0"/></radialGradient></defs>'+
      d.map(function(p,i){return '<path class="ln" id="fxl'+i+'" pathLength="1" d="'+p+'"/>';}).join('');
    // 빛 알갱이: 센터서클 · 3점 아크 · 센터라인 · 자유투 서클
    [[1,9,0],[3,11,-4],[0,13,-7],[5,10,-2]].forEach(function(g){
      html+='<g class="gl"><circle r="17" fill="url(#fxg)"/><circle r="2.4" fill="#fff8e6"/>'+
        '<animateMotion dur="'+g[1]+'s" begin="'+g[2]+'s" repeatCount="indefinite"><mpath href="#fxl'+g[0]+'"/></animateMotion></g>';
    });
    svg.innerHTML=html;
    if(!first)svg.querySelectorAll('.ln,.gl').forEach(function(e){e.style.animation='none';e.style.strokeDashoffset='0';e.style.opacity='1';});
    home.insertBefore(svg,home.firstChild);
  }
  function sweep(){
    if(document.querySelector('.fx-sweep'))return;
    var e=document.createElement('div'); e.className='fx-sweep'; e.setAttribute('aria-hidden','true');
    document.body.insertBefore(e,document.body.firstChild);
  }
  var t; function soon(){clearTimeout(t);t=setTimeout(build,120);}
  function boot(){
    sweep();
    var tries=0;(function wait(){ if(document.getElementById('cup'))build(); else if(tries++<80)setTimeout(wait,50); })();
    addEventListener('resize',soon); addEventListener('orientationchange',soon); addEventListener('hashchange',function(){setTimeout(build,60);});
    if(window.ResizeObserver){var ro=new ResizeObserver(soon);var tm=0;(function obs(){var c=document.getElementById('cup');if(c)ro.observe(c);else if(tm++<80)setTimeout(obs,50);})();}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
