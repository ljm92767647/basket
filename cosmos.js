(() => {
  const sky=document.createElement('div');
  sky.id='cosmos';
  sky.setAttribute('aria-hidden','true');
  sky.innerHTML='<div class="mist west"></div><div class="mist east"></div><canvas></canvas><div class="planet"><div class="projection"><div class="leather"></div></div></div><div class="sun"></div>';
  document.body.prepend(sky);
  const stars=sky.querySelector('canvas'),ctx=stars.getContext('2d');
  function paint(){
    const w=sky.clientWidth,h=sky.clientHeight,d=Math.min(devicePixelRatio,2);
    const planet=sky.querySelector('.planet');
    sky.querySelector('.projection').style.transform='scaleY('+planet.clientHeight/planet.clientWidth+')';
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
