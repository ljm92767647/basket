// The outer seams of weave.svg cross every 94px from the top centre.
(() => {
  const layer = document.createElement('div');
  layer.setAttribute('aria-hidden', 'true');
  layer.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100lvh;overflow:hidden;z-index:-1;pointer-events:none;contain:strict';
  document.body.prepend(layer);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const paths = [
    [.16,.24,45,6.7,.22], [.86,.64,135,7.6,.39],
    [.28,.79,-45,8.1,.08], [.78,.18,225,6.4,.54],
    [.44,.11,135,8.7,.12], [.94,.32,-135,7.1,.25],
    [.08,.70,-45,7.8,.47], [.60,.83,45,9.1,.36],
    [.58,.41,-45,8.3,.66], [.35,.51,135,7.4,.72]
  ];
  function draw() {
    layer.replaceChildren();
    if (reduced.matches) return;
    const w = layer.clientWidth, h = layer.clientHeight;
    const small = w < 760;
    const distance = Math.min(small ? 165 : 295, w * .41, h * .42);
    for (const [x,y,angle,period,phase] of paths.slice(0,small ? 4 : 10)) {
      const beam = document.createElement('div');
      const left = w/2 + 47 * Math.round((x-.5)*w/47);
      const top = 94 * Math.round((y*h - (left-w/2))/94) + (left-w/2);
      const width = small ? 78 : 125;
      beam.style.cssText = 'position:absolute;height:1.6px;border-radius:100%;background:linear-gradient(90deg,transparent,#f9ad3344 30%,#ffca60aa 65%,#fff8dc 88%,transparent);filter:drop-shadow(0 0 3px #ffac35) drop-shadow(0 0 7px #ff9c2277)';
      Object.assign(beam.style,{width:width+'px',left:(left-width/2)+'px',top:(top-.8)+'px'});
      layer.append(beam);
      const frame = (offset, opacity) => ({offset,opacity,transform:'rotate('+angle+'deg) translateX('+((offset-.34)*distance*2)+'px)'});
      beam.animate([frame(0,0),frame(.16,.66),frame(.34,.94),frame(.52,.63),frame(.68,0),frame(1,0)],
        {duration:period*1000,delay:-phase*period*1000,iterations:Infinity});
    }
  }
  new ResizeObserver(draw).observe(layer);
  reduced.addEventListener('change', draw);
})();
