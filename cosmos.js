(() => {
  const sky=document.createElement('div');
  sky.id='cosmos';
  sky.setAttribute('aria-hidden','true');
  sky.innerHTML='<div class="mist west"></div><div class="mist east"></div><canvas></canvas><div class="planet"></div>';
  const ball=sky.querySelector('.planet');
  // The PNG and light use the same 1700-unit radius.
  const rays=Array.from({length:45},(_,i)=>{
    const len=88+Math.sin(i*117)**4*135;
    return '<path d="M-4 0L0 -'+len+'L4 0Z" transform="rotate('+(i*4-88)+')" opacity="'+(.09+.26*Math.sin(i*79)**4)+'" fill="url(#sun-beam)"/>';
  }).join('');
  ball.innerHTML=`<svg viewBox="0 300 1672 460" preserveAspectRatio="none" width="100%" height="100%" style="overflow:visible">
    <defs>
      <clipPath id="horizon-cut"><circle cx="440" cy="2000" r="1700"/></clipPath>
      <radialGradient id="falloff" gradientUnits="userSpaceOnUse" cx="440" cy="300" r="1600" gradientTransform="translate(0 111) scale(1 .63)">
        <stop stop-color="#ffbb50" stop-opacity=".28"/><stop offset=".20" stop-color="#3a1102" stop-opacity=".09"/>
        <stop offset=".54" stop-color="#170400" stop-opacity=".53"/><stop offset="1" stop-color="#040101" stop-opacity=".94"/>
      </radialGradient>
      <linearGradient id="sun-beam" x2="0" y2="1"><stop stop-color="#ff9a28" stop-opacity="0"/><stop offset="1" stop-color="#ffdb79"/></linearGradient>
      <radialGradient id="sunrise">
        <stop stop-color="#fff"/><stop offset=".07" stop-color="#fffef3"/><stop offset=".16" stop-color="#ffe69a" stop-opacity=".96"/>
        <stop offset=".32" stop-color="#ffae32" stop-opacity=".69"/><stop offset=".55" stop-color="#ff7912" stop-opacity=".23"/><stop offset="1" stop-color="#ff6600" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="rim-haze" gradientUnits="userSpaceOnUse" cx="440" cy="2000" r="1890">
        <stop offset=".80" stop-color="#f60" stop-opacity="0"/><stop offset=".89" stop-color="#ff8708" stop-opacity=".12"/>
        <stop offset=".896" stop-color="#ff9c13" stop-opacity=".42"/><stop offset=".89947" stop-color="#fff59c"/>
        <stop offset=".903" stop-color="#ff9a0a" stop-opacity=".5"/><stop offset=".916" stop-color="#f60" stop-opacity=".16"/>
        <stop offset="1" stop-color="#f60" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <g clip-path="url(#horizon-cut)">
      <image href="assets/court-ball.png" x="-1460" y="110" width="3800" height="3800"/>
      <circle cx="440" cy="2000" r="1700" fill="url(#falloff)"/>
    </g>
    <circle cx="440" cy="2000" r="1890" fill="url(#rim-haze)"/>
    <circle cx="440" cy="2000" r="1700" fill="none" stroke="#fffac3" stroke-width="4.4"/>
    <g class="solar-arc" style="mix-blend-mode:screen">
     <g transform="translate(440 300) scale(1.2)">
      ${rays}
      <ellipse rx="257" ry="210" fill="url(#sunrise)" opacity=".94"/>
      <ellipse rx="124" ry="112" fill="url(#sunrise)"/>
      <ellipse rx="184" ry="34" fill="url(#sunrise)"/>
     </g>
    </g>
  </svg>`;
  const surface=ball.firstElementChild;

  document.body.prepend(sky);
  const stars=sky.querySelector('canvas'),ctx=stars.getContext('2d');
  function paint(){
    const w=sky.clientWidth,h=sky.clientHeight,d=Math.min(devicePixelRatio,2);
    const portrait=w/h<=1.2;
    const width=portrait?2230:2570;
    const height=width*ball.clientHeight/w;
    const left=portrait?1060:760;
    surface.setAttribute('viewBox',[440-left,300,width,height].join(' '));
    // Fade at the side or bottom edge, whichever the rim reaches first.
    const limit=Math.acos(Math.max(0,1-height/1700));
    const angle=span=>Math.min(limit,Math.asin(Math.min(1,span/1700)))+'rad';
    ball.style.setProperty('--rise','-'+angle(left));
    ball.style.setProperty('--set',angle(width-left));
    stars.width=w*d;stars.height=h*d;
    ctx.scale(d,d);
    let seed=27;
    const rand=()=>((seed=seed*16807%2147483647)/2147483647);
    for(let i=0;i<Math.max(440,w*h/1050);i++){
      const x=w*rand(),y=h*rand(),s=rand()**5;
      ctx.fillStyle='rgba(255,232,193,'+(.22+rand()*.72)+')';
      ctx.beginPath();ctx.arc(x,y,.32+s*.64,0,Math.PI*2);ctx.fill();
      if(s>.86){
        const halo=ctx.createRadialGradient(x,y,0,x,y,4);
        halo.addColorStop(0,'#ffbf6266');halo.addColorStop(1,'#ff983300');
        ctx.fillStyle=halo;ctx.fillRect(x-4,y-4,8,8);
      }
    }
  }
  new ResizeObserver(paint).observe(sky);
  paint();
})();
