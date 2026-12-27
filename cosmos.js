(() => {
  const sky=document.createElement('div');
  sky.id='cosmos';
  sky.setAttribute('aria-hidden','true');
  sky.innerHTML='<div class="mist west"></div><div class="mist east"></div><canvas></canvas><div class="planet"></div>';
  // Each seam follows one continuous stroke of the marked-up ball.
  const grooves='M-190 302 C40 375 170 412 335 468 S620 632 808 751 Q1010 883 1140 1110 '+
    'M-210 604 C214 549 307 505 357 443 Q407 372 430 230 '+
    'M-75 1030 C107 808 305 560 522 480 S794 417 1068 414 Q1460 400 1845 500 '+
    'M376 1120 Q382 820 536 668 C650 560 1080 629 1360 701 Q1600 763 1900 1060';
  const strokes=[[46,'#ffc364',.5,3],[42,'#4b1b08',1,0],[37,'#100805',1,0],[30,'#090605',1,1],[22,'#211411',.77,2],[11,'#34251f',.47,4]]
    .map(([width,color,opacity,y])=>'<path d="'+grooves+'" transform="translate(0 '+y+')" stroke="'+color+'" stroke-width="'+width+'" opacity="'+opacity+'"/>').join('');
  const ball=sky.querySelector('.planet');
  ball.innerHTML=`<svg viewBox="0 300 1672 460" preserveAspectRatio="none" width="100%" height="100%" style="overflow:visible">
    <defs>
      <path id="horizon-line" d="M-100 356 Q880 137 1860 862"/>
      <clipPath id="horizon-cut"><path d="M-100 356 Q880 137 1860 862 V1300 H-100Z"/></clipPath>
      <radialGradient id="falloff" gradientUnits="userSpaceOnUse" cx="550" cy="310" r="780" gradientTransform="translate(0 112) scale(1 .64)">
       <stop stop-color="#210805" stop-opacity=".02"/><stop offset=".42" stop-color="#220904" stop-opacity=".39"/><stop offset="1" stop-color="#060302" stop-opacity=".93"/>
      </radialGradient>
      <radialGradient id="sunrise"><stop stop-color="#fff"/><stop offset=".06" stop-color="#fffde0"/><stop offset=".17" stop-color="#ffcb5a" stop-opacity=".98"/><stop offset=".44" stop-color="#ff8115" stop-opacity=".44"/><stop offset="1" stop-color="#ff6500" stop-opacity="0"/></radialGradient>
      <pattern id="grain" width="1680" height="1120" x="-90" y="274" patternUnits="userSpaceOnUse">
        <image href="assets/pebble.webp" width="840" height="560" preserveAspectRatio="none"/>
        <image href="assets/pebble.webp" width="840" height="560" preserveAspectRatio="none" transform="translate(1680 0) scale(-1 1)"/>
        <image href="assets/pebble.webp" width="840" height="560" preserveAspectRatio="none" transform="translate(0 1120) scale(1 -1)"/>
        <image href="assets/pebble.webp" width="840" height="560" preserveAspectRatio="none" transform="translate(1680 1120) scale(-1 -1)"/>
      </pattern>
    </defs>
    <g clip-path="url(#horizon-cut)">
      <g class="spin">
       <rect x="-300" y="100" width="2400" height="1200" fill="url(#grain)"/>
       <g fill="none">${strokes}</g>
      </g>
      <rect x="-100" y="180" width="2000" height="1100" fill="url(#falloff)"/>
    </g>
    <g fill="none" stroke="#ff921e">
      ${[100,64,36,21,12,7].map((w,i)=>'<use href="#horizon-line" stroke-width="'+w+'" opacity="'+[.024,.045,.08,.14,.28,.47][i]+'"/>').join('')}
      <use href="#horizon-line" stroke="#fff1a0" stroke-width="3"/>
    </g>
    <ellipse cx="550" cy="317" rx="244" ry="188" fill="url(#sunrise)" style="mix-blend-mode:screen"/>
    <ellipse cx="550" cy="317" rx="92" ry="24" fill="url(#sunrise)"/>
  </svg>`;
  const surface=ball.firstElementChild;

  document.body.prepend(sky);
  const stars=sky.querySelector('canvas'),ctx=stars.getContext('2d');
  function paint(){
    const w=sky.clientWidth,h=sky.clientHeight,d=Math.min(devicePixelRatio,2);
    surface.setAttribute('viewBox',w/h<=1.2?'40 300 1050 615':'0 300 1672 460');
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
