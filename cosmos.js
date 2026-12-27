(() => {
  const sky=document.createElement('div');
  sky.id='cosmos';
  sky.setAttribute('aria-hidden','true');
  sky.innerHTML='<div class="mist west"></div><div class="mist east"></div><canvas></canvas><div class="planet"></div>';
  const ball=sky.querySelector('.planet');
  // Trace the photographed edge in native image coordinates.
  ball.innerHTML=`<svg width="100%" height="100%" preserveAspectRatio="none" style="overflow:visible">
    <defs>
      <path id="edge" d="M0 399 Q150 358 300 336 Q450 313 600 306 Q750 297 900 304 Q1050 311 1200 332 Q1350 353 1500 396 Q1586 420 1672 452"/>
      <linearGradient id="sweep">
        <stop stop-color="#ff8b21" stop-opacity="0"/>
        <stop offset=".28" stop-color="#ffab36" stop-opacity=".42"/>
        <stop offset=".5" stop-color="#fff4b4"/>
        <stop offset=".72" stop-color="#ffab36" stop-opacity=".42"/>
        <stop offset="1" stop-color="#ff8b21" stop-opacity="0"/>
      </linearGradient>
      <filter id="soft-edge" x="-10%" y="-100%" width="120%" height="300%">
        <feGaussianBlur stdDeviation="10"/>
      </filter>
      <mask id="edge-light" maskUnits="userSpaceOnUse" x="0" y="210" width="1672" height="330">
        <g fill="none" stroke="white">
          <use href="#edge" stroke-width="25" filter="url(#soft-edge)" opacity=".8"/>
          <use href="#edge" stroke-width="7"/>
        </g>
      </mask>
    </defs>
    <g class="plate">
      <image href="assets/leather-horizon.png" width="1672" height="941"/>
      <g mask="url(#edge-light)" style="mix-blend-mode:screen">
        <rect class="solar-arc" x="-340" y="210" width="680" height="330" fill="url(#sweep)"/>
      </g>
    </g>
  </svg>`;
  const surface=ball.firstElementChild;
  const plate=surface.querySelector('.plate');

  document.body.prepend(sky);
  const stars=sky.querySelector('canvas'),ctx=stars.getContext('2d');
  function paint(){
    const w=sky.clientWidth,h=sky.clientHeight,d=Math.min(devicePixelRatio,2);
    const portrait=w/h<=1.2;
    surface.setAttribute('viewBox',portrait?'96 290 930 580':'0 242 1500 435');
    plate.setAttribute('transform',portrait?'rotate(4 750 300)':'rotate(12 750 300)');
    stars.width=w*d;stars.height=h*d;
    ctx.scale(d,d);
    let seed=27;
    const rand=()=>((seed=seed*16807%2147483647)/2147483647);
    for(let i=0;i<Math.max(100,w*h/4300);i++){
      const x=w*rand(),y=h*rand()*(portrait ? .74 : .69),s=rand()**5;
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
