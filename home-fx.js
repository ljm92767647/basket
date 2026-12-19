/* 배경 모션: 패턴 빛 스윕
   - body 에 고정 레이어로 한 번만 붙여 모든 화면에서 내용 뒤에 계속 보이고, 화면 이동 때 다시 시작하지 않는다
   - 빛줄기는 px 단위로 움직여 화면 폭과 상관없이 정해진 속도로 지나간다
     · 모바일: 띠 폭 105~170px, 초당 124px
     · 웹(PC): 띠를 더 넓게(화면 폭의 23%, 260~420px), 초당 140px 로 조금 더 빠르게 */
(function(){
  var T0=performance.now(), anims=[], MOBILE='(max-aspect-ratio:1/1),(max-width:860px)';
  function sweep(){
    var W=innerWidth, mobile=matchMedia(MOBILE).matches, el=document.querySelector('.fx-sweep');
    if(!el){el=document.createElement('div');el.className='fx-sweep';el.setAttribute('aria-hidden','true');
      el.innerHTML='<i class="pat"></i><i class="glow"></i>';document.body.insertBefore(el,document.body.firstChild);}
    var bw=mobile?Math.min(Math.max(.27*W,105),170):Math.min(Math.max(.23*W,260),420);
    var speed=mobile?124:140;
    var H=innerHeight, msz=2*W+2*bw, a, b;                    // 왼쪽 밖 → 오른쪽 밖
    if(mobile){a=-msz/2-bw*1.2; b=W-msz/2+bw*2.2;}
    else{var over=bw+.2*H; a=-msz/2-over; b=W-msz/2+over;}   // 대각선 띠가 화면 밖으로 막 빠지는 만큼만 이동
    var travel=Math.abs(b-a)/speed*1000, idle=2700, total=travel+idle;
    el.style.setProperty('--bw',bw.toFixed(1)+'px'); el.style.setProperty('--msz',msz.toFixed(1)+'px');
    el.style.setProperty('--m0',a.toFixed(1)+'px');
    var phase=anims.length?(anims[0].currentTime||0)/(anims[0].effect.getTiming().duration||1):((performance.now()-T0)/total);
    anims.forEach(function(x){x.cancel();}); anims=[];
    if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
    el.querySelectorAll('i').forEach(function(i){
      var an=i.animate([
        {offset:0,maskPosition:a+'px 0',webkitMaskPosition:a+'px 0',easing:'cubic-bezier(.45,0,.55,1)'},
        {offset:travel/total,maskPosition:b+'px 0',webkitMaskPosition:b+'px 0'},
        {offset:1,maskPosition:b+'px 0',webkitMaskPosition:b+'px 0'}],{duration:total,iterations:Infinity});
      an.currentTime=(phase%1)*total; anims.push(an);
    });
  }
  var tm; function relayout(){clearTimeout(tm);tm=setTimeout(sweep,150);}
  function boot(){ sweep(); addEventListener('resize',relayout); addEventListener('orientationchange',relayout); }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
