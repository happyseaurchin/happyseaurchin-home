/* THE AI UPGRADE's own script (17 December 2026, lane engage.1): the rings in each opening, the copy buttons, and the
   site's bar. Nothing is read from the beach or written to it. The rings stand at ln(1 + minutes) of the widest, as
   /meet-scan-talk's do, so the gaps between twenty minutes, an hour, three hours and ten days are the clock's own. */
(function(){
  var NS = 'http://www.w3.org/2000/svg';
  var CX = 112, CY = 304, R0 = 62, SPAN = 198, WIDE = Math.log(1 + 14400);
  var RINGS = [
    { m: 20,    label: '20 min',      stage: 1 },
    { m: 60,    label: '1 hour',      stage: 2 },
    { m: 180,   label: '3 hours',     stage: 3 },
    { m: 14400, label: '10 days',     stage: 3, cls: 'dash' },
    { m: null,  label: 'the network', stage: 4, cls: 'dot' }
  ];
  function el(name, attrs){ var e = document.createElementNS(NS, name); for (var k in attrs) e.setAttribute(k, attrs[k]); return e; }

  function draw(svg){
    var here = Number(document.documentElement.getAttribute('data-stage') || 0);
    svg.setAttribute('viewBox', '0 0 420 320');
    svg.setAttribute('aria-hidden', 'true');
    RINGS.forEach(function(ring, i){
      var r = ring.m == null ? 286 : R0 + SPAN * Math.log(1 + ring.m) / WIDE;
      var on = here === 0 || ring.stage === here;
      var p = el('path', { d: 'M' + (CX + r) + ' ' + CY + ' A' + r + ' ' + r + ' 0 0 0 ' + CX + ' ' + (CY - r),
        'class': 'r' + (ring.cls ? ' ' + ring.cls : '') + (on ? ' on' : '') });
      p.style.setProperty('--len', String(Math.ceil(Math.PI * r / 2)));
      p.style.animationDelay = (i * 0.16) + 's';
      if (on) p.style.stroke = here === 0 ? 'var(--s' + ring.stage + ')' : 'var(--st)';
      svg.appendChild(p);
      /* each ring named at the height its arc reaches, left of the shore's line, where no arc crosses it */
      var t = el('text', { x: CX - 12, y: (CY - r + 4).toFixed(1), 'text-anchor': 'end', 'class': on ? 'on' : '' });
      t.textContent = ring.label;
      svg.appendChild(t);
    });
    svg.appendChild(el('line', { x1: CX, y1: CY, x2: CX, y2: 8, 'class': 'axis' }));
    svg.appendChild(el('circle', { cx: CX, cy: CY, r: 6, 'class': 'shore' }));
  }

  function copy(btn){
    var target = document.querySelector(btn.getAttribute('data-copy'));
    if (!target) return;
    var text = target.innerText.replace(/\n{3,}/g, '\n\n').trim();
    var said = btn.textContent;
    function done(ok){ btn.textContent = ok ? 'copied ✓' : 'select and copy'; setTimeout(function(){ btn.textContent = said; }, 2200); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function(){ done(true); }, function(){ done(false); });
    else done(false);
  }

  function start(){
    Array.prototype.forEach.call(document.querySelectorAll('svg.rings'), draw);
    Array.prototype.forEach.call(document.querySelectorAll('[data-copy]'), function(b){ b.addEventListener('click', function(){ copy(b); }); });
    /* the site's bar: these pages are the site's own, standing in no one's handle */
    if (window.siteDoors) siteDoors({ handle: null, here: 'ai-upgrade', site: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
