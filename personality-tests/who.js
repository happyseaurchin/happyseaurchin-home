/* personality-tests/who.js — the one place a name and a passphrase are asked for (2 January 2027, keel, at David Pinto's word: "we
 * may have to have a pop-up or something to explain there is no registration. This is using the beach. Nice and simple. So choose a
 * passphrase and a username that you won't forget … we can't remind you of it … But the content is yours").
 *
 *   aboutWho.ask({ title, hint, go, not, back }) gives { name, key, word }, or null where they've shut it.
 *     title   the question at the top; hint  a line about the name; go  the word on the button
 *     not     a name that can't be theirs, since it's the person they're talking to
 *     back    true for somebody who has a name already, who's only asked to put it in again
 *
 * One form does for everybody. A name that's new is claimed, and a name that stands is opened by its passphrase, so nobody has to
 * say which they are. The words in the field can be read as they're chosen, and turn to dots as they're sent, which is when a phone
 * offers to keep them. */
(function () {
  'use strict';
  const K = window.aboutMe, esc = window.aboutLook.esc; let box = null;
  const NEW = '<b>There’s nothing to register.</b> This uses <a href="/animations/what-the-beach-gives" target="_blank" rel="noopener">the beach</a>, so choose a name and a passphrase that you won’t forget.', BACK = 'Put in the name and the passphrase that you chose.';
  const LOW = 'We don’t keep your passphrase, so we can’t remind you of it. What you write is yours, and your passphrase is how you change it or take it back.', LOST = 'We don’t keep passphrases, so we can’t remind you of yours. If it’s gone, choose a new name and start again.';
  function draw(o) {
    if (!box) { box = document.createElement('dialog'); box.className = 'whois'; box.setAttribute('aria-labelledby', 'whois-h'); document.body.appendChild(box); }
    box.innerHTML = `<form novalidate><button type="button" class="x" aria-label="Close">×</button><h2 id="whois-h">${esc(o.title)}</h2><p>${o.back ? BACK : NEW}</p>
      <label class="f">Your name${o.hint ? `<small>${esc(o.hint)}</small>` : ''}<input type="text" name="who" maxlength="32" autocomplete="username" autocapitalize="words" autocorrect="off" spellcheck="false" value="${esc(o.name || '')}"></label><p class="hint" data-at="who" aria-live="polite"></p>
      <div class="f"><label for="whois-k">Your passphrase${o.back ? '' : '<small>Three or four words that you’ll remember.</small>'}</label><span class="both"><input type="${o.back ? 'password' : 'text'}" id="whois-k" name="pass" maxlength="120" autocomplete="${o.back ? 'current' : 'new'}-password" autocapitalize="none" autocorrect="off" spellcheck="false"><button type="button" data-do="see">${o.back ? 'Show' : 'Hide'}</button></span>${o.back ? '' : '<button type="button" class="lk" data-do="make">Suggest one</button>'}</div>
      <label class="f" data-apart hidden>Your private word<small>The one that your sealed lines open with.</small><input type="password" name="apart" maxlength="120" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false"></label>
      <button class="b wide">${esc(o.go)}</button><p class="hint" data-at="all" aria-live="polite"></p><p class="low">${o.back ? LOST : LOW}</p></form>`;
  }
  function ask(o) {
    o = Object.assign({ title: 'And you are?', hint: '', go: 'That’s me', not: '', back: false }, o); draw(o);
    return new Promise((done) => {
      const f = box.querySelector('form'), at = (w) => f.querySelector(`[data-at="${w}"]`), see = f.querySelector('[data-do=see]'), btn = f.querySelector('button.b'); let sure = '', made = '', out = null;
      const say = (t, where, good) => { for (const w of ['who', 'all']) { at(w).textContent = w === (where || 'all') ? t : ''; at(w).className = 'hint' + (good ? '' : ' bad'); } }, show = (yes) => { f.pass.type = yes ? 'text' : 'password'; see.textContent = yes ? 'Hide' : 'Show'; };
      const mine = (n) => !!o.not && K.slug(K.handleOf(n)) === K.slug(o.not), taken = (n) => 'There’s a ' + n + ' here already. If that’s you, put in your passphrase. If it isn’t, choose another name.';
      box.onclose = () => { box.innerHTML = ''; done(out); };
      box.onclick = (e) => { if (e.target === box || e.target.closest('.x')) box.close(); };
      see.onclick = () => show(f.pass.type === 'password');
      const make = f.querySelector('[data-do=make]'); if (make) make.onclick = async () => { make.disabled = true; f.pass.value = made = await K.makeKey(); make.disabled = false; show(true); say('Make a note of it.', 'all', true); };
      let looked = 0; f.who.onchange = async () => {
        const n = f.who.value, turn = ++looked; say('', 'who'); if (!n.trim()) return; if (mine(n)) return say('That’s my name. What’s yours?', 'who'); const no = K.amiss(n); if (no) return say(no, 'who'); if (o.back) return;
        const s = await K.standing(n).catch(() => null); if (turn !== looked || !f.isConnected) return;
        if (s) { if (f.pass.value === made) f.pass.value = ''; say(taken(s.name), 'who', true); } else if (K.handleOf(n) !== n.trim()) say('You’ll be ' + K.handleOf(n) + ' here.', 'who', true);
      };
      f.onsubmit = async (e) => {
        e.preventDefault(); if (btn.disabled) return; const n = f.who.value, k = f.pass.value.trim(), was = f.pass.type; looked++;
        let no = mine(n) ? 'That’s my name. What’s yours?' : K.amiss(n); if (no) { say(no, 'who'); return f.who.focus(); }
        btn.disabled = true; say('Just a moment.', 'all', true); f.pass.type = 'password';
        const stop = (t, where, el) => { show(was === 'text'); say(t, where); (el || f.pass).focus(); };
        try {
          const s = await K.standing(n);
          if (s) { if (!k) return stop(taken(s.name), 'who'); const r = await K.own(s.name, k, f.apart.value.trim()); if (!r.ok && r.code === 'word') { const more = f.querySelector('[data-apart]'), again = !more.hidden; more.hidden = false; return stop(again ? 'That isn’t the word it opens with.' : r.error, 'all', f.apart); } if (!r.ok) return stop(r.code === 'key' && !o.back ? 'There’s a ' + s.name + ' here already, and that isn’t their passphrase. If you aren’t that ' + s.name + ', choose another name.' : r.error, 'all'); out = r.me; return box.close(); }
          if (o.back) return stop('Nobody here is called ' + K.clean(n) + ' yet. Is it spelt the same as before?', 'who', f.who);
          no = K.amiss(n, k); if (no) return stop(no, 'all');
          const h = K.handleOf(n); if (sure !== h && await K.io.written(h)) { sure = h; return stop('Somebody called ' + h + ' has written here before. If that was you, press again. If it wasn’t, choose another name.', 'all', btn); }
          out = (await K.newcomer(n, k)).me; box.close();
        } catch (x) { stop(x && x.told ? x.message : 'The beach didn’t answer. Try again in a moment.', x && x.code === 'taken' ? 'who' : 'all'); } finally { btn.disabled = false; }
      };
      box.showModal(); if (!o.name) f.who.focus(); else f.pass.focus();
    });
  }
  window.aboutWho = { ask };
}());
