/* 배경 모션: 무질서한 패턴 빛
   - body 에 고정 레이어로 한 번만 붙여 모든 화면에서 내용 뒤에 계속 보이고, 화면 이동 때 다시 시작하지 않는다
   - 빛 덩어리 여러 개가 겹치며 무작위 위치에서 서서히 밝아졌다가 살짝 흘러가며 서서히 사라진다
   - 빛이 하나도 없는 틈은 아주 짧고, 처음 열 때도 갑자기 나타나지 않고 0 에서부터 서서히 밝아진다
     · 웹(PC): 덩어리 5개, 한 번 3.2~5s
     · 모바일: 덩어리 4개, 한 번 4.5~7s */
(function(){
  var MOBILE='(max-aspect-ratio:1/1),(max-width:860px)', el, blobs=[];
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  function R(a,b){return a+Math.random()*(b-a);}
  function cfg(){
    var m=matchMedia(MOBILE).matches, W=innerWidth, H=innerHeight, L=Math.max(W,H);
    return m?{n:4,life:[4500,7000],d:[.55*L,.95*L],drift:.12*L,peak:[.6,1],gap:[0,500]}
            :{n:5,life:[3200,5000],d:[.32*L,.6*L],drift:.09*L,peak:[.6,1],gap:[0,300]};
  }
  function run(i,b,delay){
    var c=cfg(), W=innerWidth, H=innerHeight, d=R(c.d[0],c.d[1]);
    var x=R(-.15,1.15)*W-d/2, y=R(-.15,1.15)*H-d/2, ang=R(0,6.283), dx=Math.cos(ang)*c.drift, dy=Math.sin(ang)*c.drift;
    var life=R(c.life[0],c.life[1]), pk=R(c.peak[0],c.peak[1]), top=R(.38,.55);
    b.style.setProperty('--d',d.toFixed(0)+'px');
    var a=b.animate([
      {offset:0,opacity:0,maskPosition:x+'px '+y+'px',webkitMaskPosition:x+'px '+y+'px',easing:'ease-in-out'},
      {offset:top,opacity:pk,easing:'ease-in-out'},
      {offset:1,opacity:0,maskPosition:(x+dx)+'px '+(y+dy)+'px',webkitMaskPosition:(x+dx)+'px '+(y+dy)+'px'}
    ],{duration:life,delay:delay,fill:'backwards'});
    a.onfinish=function(){ if(b.isConnected) run(i,b,R(c.gap[0],c.gap[1])); };
  }
  function build(){
    var c=cfg();
    if(!el){el=document.createElement('div');el.className='fx-sweep';el.setAttribute('aria-hidden','true');
      document.body.insertBefore(el,document.body.firstChild);}
    while(blobs.length<c.n){var b=document.createElement('i');el.appendChild(b);blobs.push(b);
      run(blobs.length-1,b,(blobs.length-1)*R(500,900));}          // 순서대로 겹쳐 시작 → 첫 화면부터 서서히
    while(blobs.length>c.n){var r=blobs.pop();r.getAnimations().forEach(function(a){a.onfinish=null;a.cancel();});r.remove();}
  }
  var tm; function relayout(){clearTimeout(tm);tm=setTimeout(build,200);}
  function boot(){ build(); addEventListener('resize',relayout); addEventListener('orientationchange',relayout); }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
