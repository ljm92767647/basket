/* 시작 화면: 워드마크 + 트로피 + 분류 3줄 */
(function(){
  function build(){
    var home=document.getElementById('home');
    var t=document.getElementById('home-title');
    if(!home||!t||home.querySelector('.hof-hero'))return;
    t.innerHTML='<span class="hof-wmwrap">'+
                  '<svg class="hof-wm" viewBox="0 0 836 717" role="img" aria-label="Hall of Fame"><image href="assets/hof-wordmark-restored.png?v=g5" x="-85.27" y="-11.59" width="1023.27" height="741.62" preserveAspectRatio="none"/></svg>'+
                  '<span class="hof-trophy"><img src="assets/basket-trophy-cutout.png" alt="" aria-hidden="true"></span>'+
                '</span>'+
                '<small class="home-sport">BASKET BALL</small>';
    var hero=document.createElement('div'); hero.className='hof-hero';
    home.insertBefore(hero,t);
    hero.appendChild(t);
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
    var cover=document.createElement('div');
    cover.className='hof-page-cover'; cover.hidden=true;
    cover.setAttribute('aria-hidden','true'); document.body.appendChild(cover);
    var reduce=matchMedia('(prefers-reduced-motion: reduce)'), busy=false;

    grid.addEventListener('click',async function(e){
      var link=e.target.closest('.entry-card');
      if(!link||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      e.preventDefault(); e.stopImmediatePropagation();
      if(busy)return;
      var previousHash=location.hash, destination=link.hash;
      function go(){
        history.pushState(null,'',destination);
        window.dispatchEvent(new HashChangeEvent('hashchange'));
      }
      if(reduce.matches||!cover.animate){go();return;}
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
      cover.hidden=false;
      try{
        await animate(cover,[{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0% 0)'}],
          {duration:900,easing:'cubic-bezier(.65,0,.25,1)'});
        if(interrupted||location.hash!==previousHash)return;
        document.body.classList.add('hof-arriving');
        committing=true; go(); committing=false;
        // Keep the background still; only the newly opened content fades in.
        await new Promise(function(resolve){requestAnimationFrame(function(){requestAnimationFrame(resolve);});});
        if(interrupted)return;
        cover.hidden=true;
        var targets=[document.querySelector('header'),document.querySelector('main'),document.querySelector('a.back')].filter(Boolean);
        await Promise.all(targets.map(function(target){
          return animate(target,[{opacity:0,transform:'translateY(-10px)'},{opacity:1,transform:'translateY(0)'}],
            {duration:480,easing:'cubic-bezier(.2,.7,.2,1)'});
        }));
        var section=document.querySelector(destination);
        if(section){section.setAttribute('tabindex','-1');section.focus({preventScroll:true});}
      }catch(error){
        if(!interrupted&&location.hash===previousHash){committing=true;go();committing=false;}
      }finally{
        cover.hidden=true;
        document.body.classList.remove('hof-covering','hof-arriving');
        effects.forEach(function(effect){effect.cancel();});
        window.removeEventListener('hashchange',cancel);
        window.removeEventListener('popstate',cancel);
        busy=false;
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
