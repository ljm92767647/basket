/* COSMOS — 농구 우주 배경. 화면 비율에 맞는 그림(웹/태블릿/모바일)을 골라 깔고, 그 위에 빛의 움직임을 얹는다. */
(() => {
  const root=document.documentElement, theme=root.dataset.cosmos||(root.dataset.cosmos='a');
  const SIZE={d:[2560,1440],t:[1536,2048],m:[1170,2532]};
  const FOCUS={a:.5,b:.5,c:.18,d:.12};              // 폭이 넘칠 때 남길 가로 위치(웹)
  const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const sky=document.createElement('div'); sky.id='cosmos'; sky.setAttribute('aria-hidden','true');
  sky.innerHTML='<div class="frame"><img alt="" decoding="async"><svg class="fx" fill="none" stroke-linecap="round"></svg><canvas class="fx"></canvas></div>';
  document.body.prepend(sky);
  const img=sky.querySelector('img'), svg=sky.querySelector('svg'), cv=sky.querySelector('canvas'), ctx=cv.getContext('2d');
  const SHOW=theme!=='b';
  let shape='', view=null, stars=[], glow=[];
  img.addEventListener('load',()=>img.classList.add('on'));

  /* 네트 출렁임: 네트만 따로 그린 그림을 WebGL로 흔든다. 림에 걸린 쪽은 고정, 화면 앞으로 올수록 크게.
     WebGL이 없거나 '동작 줄이기'면 네트가 함께 그려진 한 장짜리 그림을 그대로 쓴다. */
  const net=theme==='b'&&!still?(()=>{
    const c=document.createElement('canvas'); c.className='net'; const gl=c.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false}); if(!gl)return null;
    const ball=new Image(); ball.alt=''; ball.className='ball'; img.after(ball,c);
    const AT={d:[.28633,.13472,.41953],t:[.06445,.18555,.85547],m:[-.03333,.26303,1.04786]};   // 공 그림 위치(왼쪽, 위, 폭)
    const FLY=1.05;                                                                             // 공이 림까지 날아오는 시간(초)
    /* 오른쪽 위 먼 곳에서 돌며 날아와 림에 꽂히고, 그 순간 네트가 출렁인다. 이후엔 네트가 칠 때마다 살짝 밀린다. */
    function move(s){
      let x=0,y=0,k=1,a=0;
      if(s<FLY){const p=Math.max(0,s/FLY),f=1-p*p*(1.6-.6*p); x=14*f; y=-17*f-4*Math.sin(Math.PI*p)*f; k=1-.60*f; a=150*f;}
      else{const c=(s-FLY)%8.5,h=(s-FLY<8.5?1:.55)*Math.exp(-c*2.3)*Math.sin(c*8.5); k=1+.034*h; x=-.75*h; y=.9*h; a=-1.4*h+.35*Math.sin((s-FLY)*.55);}
      ball.style.transform=`translate(${x}%,${y}%) rotate(${a}deg) scale(${k})`;
    }
    const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o;}, P=gl.createProgram();
    gl.attachShader(P,sh(gl.VERTEX_SHADER,'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}'));
    gl.attachShader(P,sh(gl.FRAGMENT_SHADER,`precision highp float;varying vec2 v;uniform sampler2D n;uniform float T,asp,r0,ease;
      void main(){
        vec2 p=(v-.5)*vec2(asp,1.)*1.075; float r=length(p),a=atan(p.y,p.x); vec2 e=p/max(r,1e-4);
        float t=clamp(1.-r0/max(r,1e-4),0.,1.), hold=smoothstep(0.,.30,t);              // t: 림 0 → 네트 끝 1
        vec2 sway=vec2(sin(T*1.25-t*3.2)+.45*sin(T*2.05-t*5.+1.),cos(T*1.05-t*2.8)+.40*sin(T*1.8-t*4.4+2.))*.040;
        float wave=sin(T*2.1-t*8.+a*2.)*.020+sin(T*1.5-t*6.-a*3.+1.7)*.013;              // 줄마다 다른 물결
        float c=mod(T,8.5), at=c*.62, hit=exp(-pow((t-at)/.13,2.))*step(c,2.2);           // 공이 통과한 듯한 출렁임
        float ring=sin(c*6.5-t*7.)*exp(-c*.85)*smoothstep(.15,.7,c);
        vec2 d=(sway+e*(wave+hit*.050+ring*.026)+vec2(-e.y,e.x)*sin(T*.9-t*4.)*.018)*hold*t*r*(asp<.7?2.7:asp<1.?2.1:1.7);
        vec2 E=vec2(asp,1.)*.5, lim=mix(vec2(.22),vec2(asp,1.)*.034,smoothstep(vec2(.45),vec2(1.),abs(p)/E)); d*=ease*lim/(lim+abs(d));   // 가장자리에서 줄 끝이 드러나지 않게 제한
        vec2 q=(p-d)/(vec2(asp,1.)*1.075)+.5; vec4 k=texture2D(n,vec2(q.x,1.-q.y)); gl_FragColor=vec4(k.rgb*k.a,k.a);
      }`));
    gl.linkProgram(P); if(!gl.getProgramParameter(P,gl.LINK_STATUS)){c.remove();return null;} gl.useProgram(P);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(P,0,'a');
    gl.vertexAttribPointer(gl.getAttribLocation(P,'a'),2,gl.FLOAT,false,0,0); gl.enableVertexAttribArray(gl.getAttribLocation(P,'a'));
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture()); for(const [k,x] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,x);
    const U=k=>gl.getUniformLocation(P,k), uT=U('T'),uE=U('ease'),uA=U('asp'),uR=U('r0'); let on=false,start=0,job=0,skip=0;
    c.addEventListener('webglcontextlost',()=>{on=false;c.remove();ball.remove();img.src=file('');});
    let seen=false; const show=v=>[c,ball].forEach(e=>e.style.opacity=v);
    return {
      load(){ const id=++job, a=new Image(), b=new Image(), o=new Image(); on=false; show(0);
        a.src=file('-base'); b.src=file('-net'); o.src=file('-ball');
        Promise.all([a.decode(),b.decode(),o.decode()]).then(()=>{ if(id!==job)return;
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,b);
          const [W,H]=SIZE[shape]; gl.uniform1f(uA,W/H); gl.uniform1f(uR,{d:.335,t:.292,m:.216}[shape]);
          const [l,t,w]=AT[shape]; ball.src=o.src; ball.style.left=l*100+'%'; ball.style.top=t*100+'%'; ball.style.width=w*100+'%';
          on=true; start=0; skip=seen||document.body.dataset.view!=='home'?FLY:0; seen=true; this.draw(performance.now()); img.src=a.src; show(1); }).catch(()=>{ if(id===job){ball.remove();c.remove();img.src=file('');} }); },
      size(w,h){const d=Math.min(devicePixelRatio||1,1.5)*1.075; c.width=w*d; c.height=h*d; gl.viewport(0,0,c.width,c.height); if(on)this.draw(performance.now());},
      draw(t){ if(!on||document.body.dataset.view!=='home'&&start)return; start=start||t; const s=(t-start)/1000+skip; move(s); gl.uniform1f(uT,s-FLY+17.); gl.uniform1f(uE,Math.min(1,.25+s/FLY*.75)); gl.drawArrays(gl.TRIANGLES,0,3); }
    };
  })():null;
  const file=x=>`assets/cosmos/${theme}-${{d:'web',t:'tablet',m:'mobile'}[shape]}${x}.webp?v=2`;

  /* 길을 따라 흐르는 금빛: 머리로 갈수록 밝아지는 네 겹의 선 */
  function runner(d,sec,delay,base=.2,len=150,w=1.6){
    const lay=(o,c,k)=>{const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',d);p.setAttribute('stroke',c);p.setAttribute('stroke-width',k);p.setAttribute('opacity',o);svg.append(p);return p;};
    if(base)lay(base,'#ffd590',w*.8);
    [[1,.16],[.7,.3],[.42,.5],[.18,1]].forEach(([f,o],k)=>{
      const p=lay(o,'#ffe6b8',w*(1+k*.22)), L=p.getTotalLength(), n=len*f;
      p.setAttribute('stroke-dasharray',n+' '+(L-n));
      if(!still)p.animate([{strokeDashoffset:n/2+'px'},{strokeDashoffset:n/2-L+'px'}],{duration:sec*1000,delay:-delay*1000,iterations:Infinity});
    });
  }
  const circle=(x,y,rx,ry=rx)=>`M${x-rx} ${y}a${rx} ${ry} 0 1 1 ${rx*2} 0a${rx} ${ry} 0 1 1 ${-rx*2} 0`;
  function lines(W,H){
    svg.replaceChildren(); svg.setAttribute('viewBox',`0 0 ${W} ${H}`); glow=[];
    const u=shape==='d'?1:1.0, S=(x,y,r,c,a,p,t)=>glow.push({x:x*W,y:y*H,r:r*H,c,a,p,t});
    if(theme==='a'){
      const R=shape==='d'?H*.50:W*.60;
      runner(circle(W/2,H*.53,R),26,3,.2,230,2);
      runner(`M${-W*.08} ${H*1.02}Q${W*.20} ${H*.55} ${W*.34} ${H*-.05}`,31,9,.12,260,1.8);
      runner(`M${W*.66} ${H*-.05}Q${W*.86} ${H*.50} ${W*1.08} ${H*.94}`,24,14,.14,260,1.8);
      S(.5,{d:.318,t:.268,m:.232}[shape],shape==='d'?.16:.075,'255,150,70',.42,4.6,0);
      S(.5,{d:.80,t:.81,m:.845}[shape],shape==='d'?.20:.09,'255,120,80',.16,6.2,2);
    }
    if(theme==='b'){
      const r={d:.372,t:.325,m:.236}[shape]*H;
      runner(circle(W/2,H/2,r),13,0,0,420,4); runner(circle(W/2,H/2,r*1.42),34,12,.14,260,1.8); runner(circle(W/2,H/2,r*2.05),47,30,.09,320,1.8);
      S(.5+Math.cos(-.95)*{d:.309*.5625,t:.271*4/3,m:.206*2.164}[shape],.5+Math.sin(-.95)*{d:.309,t:.271,m:.206}[shape],shape==='d'?.17:.09,'255,176,84',.34,5,0);
    }
    if(theme==='c'){
      const p={d:[.27,.55,.23],t:[.5,.42,.24],m:[.5,.44,.29]}[shape], R=p[2]*H*1.55;
      const c=(k)=>{const s=k*.9;return `M${p[0]*W-R*k} ${p[1]*H+R*.30*k}C${p[0]*W-R*.5*k} ${p[1]*H-R*1.05*s} ${p[0]*W+R*.7*k} ${p[1]*H-R*1.25*s} ${p[0]*W+R*1.35*k} ${p[1]*H-R*.35*k}`;};
      runner(c(1),17,3,.16,260,1.8); runner(c(1.28),25,11,.10,300,1.8);
      const f={d:[.522,.395],t:[.79,.285],m:[.93,.245]}[shape]; S(f[0],f[1],shape==='d'?.20:.10,'255,170,90',.5,5.4,0);
    }
    if(theme==='d'){
      const p={d:[.275,.5,.42],t:[.5,.31,.33],m:[.5,.275,.24]}[shape], R=p[2]*H;
      svg.innerHTML=''; const q=(k,ry)=>circle(p[0]*W,p[1]*H,R*k,R*ry);
      runner(q(1.62,.36),21,2,.15,280,2); runner(q(2.3,.62),33,17,.08,320,1.8);
      svg.style.transformOrigin=`${p[0]*100}% ${p[1]*100}%`; svg.style.transform='rotate(5deg)';
      S(p[0]-.01,p[1]+.02,p[2]*.72,'255,160,70',.42,4.2,0); S(p[0],p[1],p[2]*1.5,'255,110,50',.13,7,1);
    }
  }
  let field=(W,H)=>{
    let s=29; const R=()=>((s=s*16807%2147483647)/2147483647); stars=[];
    const n=shape==='d'?90:60;
    for(let i=0;i<n;i++){const x=R(),y=R(); stars.push({x:x*W,y:y*H,r:(.7+R()**4*2.1)*(W>2000?1.15:1.5),p:R()*6.3,v:.5+R()*1.3,w:R()>.84});}
  }
  function layout(){
    const w=sky.clientWidth,h=sky.clientHeight,ar=w/h,next=ar<.62?'m':ar<=(theme==='b'?.92:1.2)?'t':'d',[W,H]=SIZE[next];
    const k=Math.max(w/W,h/H),fw=W*k,fh=H*k,fx=next==='d'?FOCUS[theme]:.5;
    const set=(n,v)=>root.style.setProperty(n,v+'px');
    set('--fw',fw);set('--fh',fh);set('--fl',(w-fw)*fx);set('--ft',(h-fh)/2);
    if(next!==shape){shape=next;img.classList.remove('on');net?net.load():img.src=file('');lines(W,H);field(W,H);if(img.complete&&img.naturalWidth)img.classList.add('on');}
    const d=Math.min(devicePixelRatio||1,1.5); cv.width=fw*d; cv.height=fh*d; view=cv.width/W; net&&net.size(fw,fh); draw(0);
  }
  function draw(t){
    ctx.setTransform(view,0,0,view,0,0); ctx.clearRect(0,0,...SIZE[shape]); ctx.globalCompositeOperation='lighter';
    for(const g of glow){const b=.5+.5*Math.sin(t/1000*6.283/g.p+g.t),r=g.r*(.94+.12*b),c=ctx.createRadialGradient(g.x,g.y,0,g.x,g.y,r);
      c.addColorStop(0,`rgba(${g.c},${g.a*b})`);c.addColorStop(.4,`rgba(${g.c},${g.a*b*.32})`);c.addColorStop(1,`rgba(${g.c},0)`);ctx.fillStyle=c;ctx.fillRect(g.x-r,g.y-r,r*2,r*2);}
    ctx.globalCompositeOperation='source-over';
    for(const s of SHOW?stars:[]){const a=.12+.75*(.5+.5*Math.sin(t/1000*s.v+s.p))**2;ctx.fillStyle=`rgba(255,238,212,${a})`;ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,6.3);ctx.fill();
      if(s.w){ctx.globalAlpha=a*.55;ctx.fillRect(s.x-s.r*7,s.y-.5,s.r*14,1);ctx.fillRect(s.x-.5,s.y-s.r*7,1,s.r*14);ctx.globalAlpha=1;}}
  }
  /* 별이 공·골대·코트 위에 뜨지 않게 하늘 영역만 남긴다 */
  const SKY={a:{d:[[.24,0,.76,.33],[.26,.70,.74,1],[0,.45,.3,1]],t:[[.05,0,.95,.28],[.1,.72,.9,1],[0,.55,.25,1]],m:[[0,0,1,.25],[0,.75,1,1]]},
    c:{d:[[.10,.10,.60,1],[0,.68,1,1]],t:[[0,.10,1,1]],m:[[0,.15,1,1]]},
    d:{d:[[.03,.12,.52,.92]],t:[[.02,0,.98,.62]],m:[[0,0,1,.52]]}}[theme];
  const plain=field; field=(W,H)=>{plain(W,H);if(SKY)stars=stars.filter(s=>!SKY[shape].some(b=>s.x>b[0]*W&&s.x<b[2]*W&&s.y>b[1]*H&&s.y<b[3]*H));};
  new ResizeObserver(layout).observe(sky); layout();
  if(!still){let last=0;requestAnimationFrame(function loop(t){if(!document.hidden&&t-last>(net?15:32)){last=t;draw(t);net&&net.draw(t);}requestAnimationFrame(loop);});}
})();
