(() => {
  const sky=document.createElement('div');
  sky.id='cosmos';
  sky.setAttribute('aria-hidden','true');
  sky.innerHTML='<div class="mist west"></div><div class="mist east"></div><canvas></canvas><div class="planet"></div>';
  const ball=sky.querySelector('.planet');
  // Seam coordinates follow the marked desktop crop, with the horizon at y=0.
  const rays=Array.from({length:45},(_,i)=>{
    const len=88+Math.sin(i*117)**4*135;
    return '<path d="M-4 0L0 -'+len+'L4 0Z" transform="rotate('+(i*4-88)+')" opacity="'+(.09+.26*Math.sin(i*79)**4)+'" fill="url(#sun-beam)"/>';
  }).join('');
  ball.innerHTML=`<svg viewBox="0 0 1245 250" preserveAspectRatio="none" width="100%" height="100%" style="overflow:visible">
    <defs>
      <clipPath id="horizon-cut"><circle cx="210" cy="2050" r="2050"/></clipPath>
      <image id="pebbles" href="assets/pebble.webp" width="536" height="520" preserveAspectRatio="none"/>
      <pattern id="grain" patternUnits="userSpaceOnUse" width="1068" height="520" x="-81">
        <use href="#pebbles"/><use href="#pebbles" transform="translate(1068 0) scale(-1 1)"/>
      </pattern>
      <path id="channels" d="M-15 4 Q128 76 189 111 T294 169 Q380 211 470 301
        M-35 321 Q17 207 189 111 C284 52 337 40 465 15
        M-32 119 C87 121 190 88 183 -10
        M205 325 C183 204 217 168 283 128 C342 90 508 96 676 101 S1000 189 1210 271"/>
      <linearGradient id="taper" gradientUnits="userSpaceOnUse" x2="0" y2="100">
        <stop stop-color="white" stop-opacity="0"/><stop offset="1" stop-color="white"/>
      </linearGradient>
      <mask id="near" maskUnits="userSpaceOnUse" x="0" y="0" width="1300" height="400">
        <rect width="1300" height="400" fill="url(#taper)"/>
      </mask>
      <radialGradient id="falloff" gradientUnits="userSpaceOnUse" cx="405" cy="55" r="527" gradientTransform="scale(1 .5)">
        <stop stop-color="#ffbb50" stop-opacity=".14"/><stop offset=".22" stop-color="#3a1102" stop-opacity=".03"/>
        <stop offset=".64" stop-color="#170400" stop-opacity=".55"/><stop offset="1" stop-color="#040101" stop-opacity=".88"/>
      </radialGradient>
      <linearGradient id="sun-beam" x2="0" y2="1"><stop stop-color="#ff9a28" stop-opacity="0"/><stop offset="1" stop-color="#ffdb79"/></linearGradient>
      <radialGradient id="sunrise">
        <stop stop-color="#fff"/><stop offset=".07" stop-color="#fffef3"/><stop offset=".16" stop-color="#ffe69a" stop-opacity=".96"/>
        <stop offset=".32" stop-color="#ffae32" stop-opacity=".69"/><stop offset=".55" stop-color="#ff7912" stop-opacity=".23"/><stop offset="1" stop-color="#ff6600" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="rim-haze" gradientUnits="userSpaceOnUse" cx="210" cy="2050" r="2279.12">
        <stop offset=".80" stop-color="#f60" stop-opacity="0"/><stop offset=".89" stop-color="#ff8708" stop-opacity=".12"/>
        <stop offset=".898" stop-color="#ff9c13" stop-opacity=".42"/><stop offset=".89947" stop-color="#fff59c"/>
        <stop offset=".901" stop-color="#ff9a0a" stop-opacity=".5"/><stop offset=".909" stop-color="#f60" stop-opacity=".16"/>
        <stop offset=".95" stop-color="#f60" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <g clip-path="url(#horizon-cut)">
      <rect width="1300" height="400" fill="url(#grain)" style="filter:contrast(1.19) brightness(.89)"/>
      <g fill="none" stroke-linejoin="round">
        <use href="#channels" stroke="#240900" stroke-width="12" opacity=".74"/>
        <use href="#channels" stroke="#090502" stroke-width="8"/>
        <g mask="url(#near)">
          <use href="#channels" stroke="#210800" stroke-width="25" opacity=".58"/>
          <use href="#channels" stroke="#0a0402" stroke-width="20"/>
          <use href="#channels" stroke="#ed9235" stroke-width="17" opacity=".67" y="1"/>
          <use href="#channels" stroke="#060302" stroke-width="16"/>
          <use href="#channels" stroke="#150f0c" stroke-width="12"/>
          <use href="#channels" stroke="#231a14" stroke-width="7" y="1"/>
        </g>
      </g>
      <circle cx="210" cy="2050" r="2050" fill="url(#falloff)"/>
    </g>
    <circle cx="210" cy="2050" r="2279.12" fill="url(#rim-haze)"/>
    <circle cx="210" cy="2050" r="2050" fill="none" stroke="#fffac3" stroke-width="2.1"/>
    <g class="solar-arc" style="mix-blend-mode:screen">
     <g transform="translate(210 0) scale(.57)">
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
    const width=portrait?510:1245;
    const height=portrait?Math.min(340,width*ball.clientHeight/w):250;
    const left=portrait?150:210;
    surface.setAttribute('viewBox',[210-left,0,width,height].join(' '));
    const limit=Math.acos(1-height/2050);
    const angle=span=>Math.min(limit,Math.asin(span/2050))+'rad';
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
