/* 시작 화면: 워드마크 + 트로피 + 분류 3줄 */
(function(){
  function build(){
    var home=document.getElementById('home');
    var t=document.getElementById('home-title');
    if(!home||!t||home.querySelector('.hof-hero'))return;
    t.innerHTML='<svg class="lettering" role="img" aria-label="Hall of Fame · For BasketBall" viewBox="0 0 704 262"><defs><linearGradient id="amber" x2=".2" y2="1"><stop stop-color="#ffe7b4"/><stop offset=".75" stop-color="#ffda8d"/><stop offset="1" stop-color="#be804b"/></linearGradient><linearGradient id="sportGold" href="#amber" gradientUnits="userSpaceOnUse" x1="42" y1="214" x2="46.8" y2="238" gradientTransform="translate(42 214) scale(7.4 1) translate(-42 -214)"/></defs><path fill="none" stroke="url(#amber)" stroke-width="8" d="M10 6V114M10 60H94M94 6V114 M111 114L160 8L209 114M125 83H195 M229 6V110H295 M313 6V110H379 M425 60a52 52 0 1 0 104 0a52 52 0 1 0-104 0 M549 114V10H615M549 60H605 " transform="translate(3 0) scale(.94 1)"/><path fill="none" stroke="#ffda8d" stroke-width="8" d="M138 256V152H206M138 202H198 M202 256L251 150L300 256M216 225H286 M320 256V154L369 221L418 154V256 M512 152H441V252H512M441 202H505" transform="translate(218 0) scale(.94 1)"/><path fill="none" stroke="url(#sportGold)" stroke-width="2.25" transform="translate(10 186) scale(1.29) translate(0 -212.875)" d="M1 238V214H18M1 225H15 M38 229a9 9 0 1 1-18 0a9 9 0 1 1 18 0 M44 238V220M44 229Q44 220 53 220 M66 238V214H76C85 214 85 225 76 225H66H77C86 225 86 238 77 238Z M105 220V238 M105 229a9 9 0 1 1-18 0a9 9 0 1 1 18 0 M124 222C114 216 104 225 117 229S122 242 110 236 M130 212V238M145 220L130 232M136 227L146 238 M150 229H168A9 9 0 1 0 166 235 M176 214V234Q176 238 183 238M171 220H182 M189 238V214H199C208 214 208 225 199 225H189H200C209 225 209 238 200 238Z M228 220V238 M228 229a9 9 0 1 1-18 0a9 9 0 1 1 18 0 M235 212V238 M242 212V238"/></svg>';
    const hero=document.createElement('div');
    hero.className='medallion';
    hero.innerHTML=`<svg id="cup" aria-hidden="true" viewBox="405 -140 1106 1200">
    <defs>
    <radialGradient id="fade"><stop offset=".83" stop-color="white"/><stop offset="1" stop-color="black"/></radialGradient>
    <mask id="rim"><ellipse cx="958" cy="548" rx="640" ry="590" fill="url(#fade)"/><circle cx="958" cy="544" r="425" fill="black"/></mask>
    <clipPath id="bowl"><path d="M533 -150H1383V544A425 425 0 0 1 533 544Z"/></clipPath>
    </defs>
    <circle cx="958" cy="544" r="428" fill="#06070bcc"/>
    <image href="assets/webber-frame.avif" width="1920" height="1080" mask="url(#rim)"/>
    <defs>
      <radialGradient id="rim-falloff">
        <stop stop-color="white"/><stop offset=".32" stop-color="#999"/><stop offset="1" stop-color="black"/>
      </radialGradient>
      <mask id="rim-reflection" maskUnits="userSpaceOnUse" x="365" y="0" width="1200" height="1080">
        <g class="rim-turn">
          <ellipse cx="503" cy="544" rx="102" ry="158" fill="url(#rim-falloff)"/>
          <ellipse cx="1413" cy="544" rx="88" ry="95" fill="url(#rim-falloff)" opacity=".68"/>
        </g>
      </mask>
    </defs>
    <style>
      .rim-turn { transform-origin:958px 544px; animation:rim-drift 13s linear infinite }
      .rim-sheen { pointer-events:none;mix-blend-mode:screen }
      @keyframes rim-drift { from {transform:rotate(-28deg)} to {transform:rotate(332deg)} }
      @media(prefers-reduced-motion:reduce){.rim-sheen{display:none}.rim-turn{animation:none}}
    </style>
    <g class="rim-sheen" mask="url(#rim-reflection)">
      <g style="filter:contrast(1.18) brightness(2.4)">
        <image href="assets/webber-frame.avif" width="1920" height="1080" mask="url(#rim)"/>
      </g>
      <g class="rim-turn">
        <ellipse cx="505" cy="544" rx="2.4" ry="88" fill="url(#rim-falloff)" style="mix-blend-mode:screen"/>
      </g>
    </g>
    <g clip-path="url(#bowl)"><image href="assets/basket-trophy-cutout.png" x="550" y="-140" width="808" height="1212"/></g>
    </svg>`;
    home.insertBefore(hero,t);
    hero.append(t);
  }
  function headvar(){
    var h=document.querySelector('header');
    if(h)document.documentElement.style.setProperty('--hf-head',h.offsetHeight+'px');
  }

  // Reveal the destination background from top to bottom, then its content.
  function motion(){
    var grid=document.querySelector('.entry-grid');
    if(!grid||grid.dataset.hofMotion)return;
    grid.dataset.hofMotion='1';
    var reduce=matchMedia('(prefers-reduced-motion: reduce)'), busy=false, pending=null, finishEntry=null;

    document.addEventListener('click',async function(e){
      var link=e.target.closest('.entry-card,header a[href^="#"]');
      if(!link||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      e.preventDefault(); e.stopImmediatePropagation();
      if(busy){pending=link;if(finishEntry)finishEntry();return;}
      if(link.hash==='#'+document.body.dataset.view){window.scrollTo(0,0);return;}
      var previousHash=location.hash, destination=link.hash;
      function go(){
        history.pushState(null,'',destination);
        window.dispatchEvent(new HashChangeEvent('hashchange'));
      }
      if(reduce.matches||!grid.animate){go();return;}
      busy=true;
      var effects=[], committing=false, interrupted=false;
      function cancel(){
        if(committing)return;
        interrupted=true; effects.forEach(function(effect){effect.cancel();});
      }
      function animate(element,frames,options){
        var effect=element.animate(frames,Object.assign({fill:'both'},options));
        effects.push(effect); return effect.finished;
      }
      window.addEventListener('hashchange',cancel);
      window.addEventListener('popstate',cancel);
      document.body.classList.add('hof-covering');
      try{
        const fromHome=document.body.dataset.view==='home';
        const keepBar=!fromHome && destination!=='#home';
        document.body.classList.toggle('keep-bar',keepBar);
        var outgoing=fromHome?['#cup','#home-title','.entry-grid']:keepBar?['main','a.back']:['header','main','a.back'];
        await Promise.all(outgoing.map(s=>document.querySelector(s)).filter(el=>el&&el.getClientRects().length).map(function(el){
          return animate(el,[{opacity:1},{opacity:0}],{duration:el.id==='cup'?740:390,easing:'ease-in-out'});
        }));
        if(interrupted||location.hash!==previousHash)return;
        document.body.classList.add('hof-arriving');
        effects.splice(0).forEach(effect=>effect.cancel());
        committing=true; go(); committing=false;
        // Keep the background still; only the newly opened content fades in.
        await new Promise(function(resolve){requestAnimationFrame(function(){requestAnimationFrame(resolve);});});
        if(interrupted)return;
        var destinationSection=document.querySelector(destination);
        var selector=destination==='#clubs'?'.team-toolbar,.club-group':
          destination==='#uniforms'?'.collection-toolbar,.uniform-group':':scope > *';
        var targets=(keepBar?[]:[document.querySelector('header')]).concat(
          destinationSection?Array.from(destinationSection.querySelectorAll(selector)):[]);
        if(destination==='#uniforms')targets.push(document.querySelector('#notes'));
        targets.push(document.querySelector('a.back'));
        targets=targets.filter(function(target){return target&&target.getClientRects().length;});
        if(destination==='#home')targets=[document.querySelector('#cup'),document.querySelector('#home-title'),...grid.querySelectorAll('.entry-card')];
        var entrances=targets.map(function(target,index){
          if(target.id==='cup')return animate(target,[{opacity:0},{opacity:1}],{duration:740,easing:'ease-in-out'});
          return animate(target,[{opacity:0,transform:'translateY(-16px)'},{opacity:1,transform:'translateY(0)'}],
            {duration:520,delay:index*165,easing:'cubic-bezier(.2,.7,.2,1)'});
        });
        // Delayed effects already hide each item before the background is uncovered.
        document.body.classList.remove('hof-arriving','hof-covering');
        
        finishEntry=()=>effects.forEach(effect=>effect.finish());
        if(pending)finishEntry();
        await Promise.all(entrances);
        var section=document.querySelector(destination);
        if(section){section.setAttribute('tabindex','-1');section.focus({preventScroll:true});}
      }catch(error){
        if(!interrupted&&location.hash===previousHash){committing=true;go();committing=false;}
      }finally{
        
        document.body.classList.remove('hof-covering','hof-arriving','keep-bar');
        effects.forEach(function(effect){effect.cancel();});
        window.removeEventListener('hashchange',cancel);
        window.removeEventListener('popstate',cancel);
        finishEntry=null;busy=false;
        if(pending){const next=pending;pending=null;if(!interrupted)next.click();}
      }
    },true);
  }

  function init(){build();headvar();motion();
    if(window.ResizeObserver){var h=document.querySelector('header');if(h)new ResizeObserver(headvar).observe(h);}
    window.addEventListener('resize',headvar);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);
  else init();
})();
