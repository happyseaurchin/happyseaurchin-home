  /* ---------- a tackle by a tap on the ball, and the ring on Easy (lane football.1, 9 December 2026, at David's word: 'you want
     to tap basically on the ball where it is currently, and that means you slide through the player, or you attempt to take
     the ball away from them. But how do you know if you've taken away the ball?'), spliced after keel's touch, which it
     leaves whole: a tap anywhere else, or on yourself, and every stroke from you, are his ----------
     A tap on the ball while a man of the other side has it, within a slide's reach of it (by the level), is a slide at it:
     keel's own lunge, aimed where the ball is going. Too far off, the tap runs you there, as any tap does. Won it (or
     Knocked it loose) is said over you when your tackle lands, Missed when the slide comes up empty. On Easy, while you
     have the ball, a ring round you shows how far you can tap and keep it at your feet. */
  const SLIDE_REACH = [4.2, 3.8, 3.5];   // metres from the ball a slide can start, on Easy, Steady and Sharp
  function levelNow() {
    const v = curView(), lv = v && v.cfg ? v.cfg.level : GAME.cfg ? GAME.cfg.level : NET.lv;
    return clamp(lv | 0, 0, 2);
  }
  function tapTackle(e) {
    const v = GAME.kind && !GAME.paused && !GES.cur ? curView() : null, me = v ? myPlayer() : null;
    const b = v && v.ball, own = b && b.own >= 0 ? v.players[b.own] : null;
    if (!me || !own || own.team === me.team || b.z > 1 || v.mode === 'pens') return onDown(e);
    const pt = [e.clientX, e.clientY], [bx, by] = toS(b.x, b.y), [mx, my] = toS(me.x, me.y);
    const db = hyp(pt[0] - bx, pt[1] - by);
    if (db > Math.max(30, 1.5 * V.s) || db >= hyp(pt[0] - mx, pt[1] - my)) return onDown(e);   // not on the ball, or nearer yourself
    if (hyp(b.x - me.x, b.y - me.y) > SLIDE_REACH[levelNow()] || me.dn > 0 || me.lg > 0) return onDown(e);   // too far: run there
    audio();
    send({ lunge: { dx: b.x + (b.vx || 0) * 0.15 - me.x, dy: b.y + (b.vy || 0) * 0.15 - me.y } });
    MARK.tk = { t: performance.now() };
    e.preventDefault();
  }
  cv.removeEventListener('pointerdown', onDown);
  cv.addEventListener('pointerdown', tapTackle, { passive: false });
  /* the ring, on Easy, while the ball is at your feet: keel's dribbling keeps his dribbling pace for a tap within 5 m and
     speeds him toward full pace by 11 m, knocking it on; the ring is where that runs past what his Dribble holds */
  function drawRing(v) {
    if (GAME.me < 0 || !v.ball || v.ball.own !== GAME.me || levelNow() !== 0) return;
    const me = v.players[GAME.me]; if (!me || !me.s || !me.s.drib || !me.s.run) return;
    const R = 5 + 6 * clamp(0.15 * me.s.drib / Math.max(0.1, me.s.run - me.s.drib), 0, 1), [sx, sy] = toS(me.x, me.y);
    ctx.save(); ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.strokeStyle = 'rgba(127,216,143,.55)'; ctx.lineWidth = 2; ctx.setLineDash([5, 7]);
    ctx.beginPath(); ctx.arc(sx, sy, R * V.s, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  const keelRender = render;
  render = function (v, dim) {
    keelRender(v, dim);
    if (dim || !v) return;
    if (MARK.tk && performance.now() - MARK.tk.t > 950) { MARK.tk = null; if (v.ball.own !== GAME.me) flash('Missed', 700, '#ff8b80'); }
    drawRing(v);
  };
  /* the old slalom's best times were on another course: the Dribbling drill starts its own */
  if (!store('fb.dribbling')) { delete S.best.slalom; store('fb.best', JSON.stringify(S.best)); store('fb.dribbling', '1'); }
  window.__footballTackle = { reach: SLIDE_REACH, level: levelNow };
