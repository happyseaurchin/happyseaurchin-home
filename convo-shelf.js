/* convo-shelf.js — a name on a talk, in the Convo library (1 Jan 2027, lane listening.1, at David's word: 'we can at least
 * see who's created the books'; function:convo-library 2).
 *
 * Nothing in a talk says who began it. Its beginner says so, or nobody does: one line in their own mirror on the clock,
 * convo-library:<name>, at the second the talk began, under their own key, 'began the talk, convo:<words>', with the place
 * on both sides of it where they put the talk at a place. Used by /convo, which begins talks, and by /convo-library, which
 * shows them; a few small acts, and nothing is said until somebody asks for it:
 *
 *   convoShelf.named()                       the name that goes on each talk this device begins ('' where none does)
 *   convoShelf.keep(name)                    that name kept on this device (convo:named); '' to stop
 *   convoShelf.signer(ask)                   → the person's name, with its key on this device: as kept, else asked for
 *                                              ('' where they'd rather not). ask: a name given already, else the browser asks
 *   convoShelf.put(fam, at, name, place)     → { ok, name, error?, quiet? }; place: { a: eleven digits, words }
 *   convoShelf.off(fam, at, name)            → the same, the line taken off whole
 *
 * TAKEN OFF MEANS GONE: an empty line, or one saying that a name was taken off, would stand at the very second the talk
 * began, and say by that whose it was. So the shelf is written again without it, its bare rungs with it.
 * Every line goes through the beach's voice (button/voice.js), which founds the shelf at the clock's own depth, asks for a
 * key where this device keeps none, and keeps it. At the open beach alone: a members' beach has no library here. */
(function(){
  'use strict';
  if (window.convoShelf) return;
  var BEACH = 'https://beach.happyseaurchin.com/.well-known/pscale-beach', FIELD = 'convo-library', KEPT = 'convo:named';
  var EARTH = '*:https://earth.beach.happyseaurchin.com:spatial:earth:';
  function kept(){ try { return (localStorage.getItem(KEPT) || '').trim(); } catch(e){ return ''; } }
  function keep(name){ try { if (name) localStorage.setItem(KEPT, name); else localStorage.removeItem(KEPT); } catch(e){} }
  function clean(n){ return (window.cleanHandle ? window.cleanHandle(n) : String(n || '').trim().replace(/^@/, '').replace(/[^A-Za-z0-9_-]/g, '')).slice(0, 32); }
  /* whether this device holds the person's key, and the key itself. One the voice has just kept (a name given on this page)
     is wrapped in the device's storage and not yet in siteKeys' memory, which is filled as a page loads: so it's asked after
     by what stands there, and opened from there */
  var HOLDS = ['next-latch:' + FIELD + ':', 'passport-latch:'], STANDS = ['beach-key:' + FIELD + ':', 'beach-key:passport:'];
  function open(name){ return name && window.siteKeys ? siteKeys.get(HOLDS[0] + name) || siteKeys.forName(name) || '' : ''; }
  function keyed(name){ return !!open(name) || (!!name && !!window.siteKeys && HOLDS.some(function(h){ return siteKeys.has(h + name); })); }
  function keyOf(name){
    var k = open(name), w = ''; if (k || !window.siteKeys) return Promise.resolve(k);
    STANDS.forEach(function(h){ try { w = w || localStorage.getItem(h + name) || ''; } catch(e){} });
    return w ? siteKeys.seal().then(function(S){ return S.keep.unwrap(w); }).then(function(t){ return t || ''; }, function(){ return ''; }) : Promise.resolve('');
  }
  function voice(){ return window.siteVoice ? siteVoice() : Promise.reject(new Error('the beach’s voice didn’t load')); }
  function intro(name){ return 'MIRROR — ' + name + '’s talks: each at the second it began, by its name and never by what was said (spine:convo-library, function:convo-library).'; }
  function shelf(name){
    return fetch(BEACH + '?block=' + encodeURIComponent(FIELD + ':' + name), { headers: { Accept: 'application/json' }, cache: 'no-store' }).then(function(r){
      if (r.status === 404) return null;
      if (!r.ok) throw new Error('the beach answered ' + r.status);
      return r.json();
    });
  }
  /* the rungs to an address, a 0 walking the underscore */
  function rungs(at){ return String(at).replace('.', '').split('').map(function(d){ return d === '0' ? '_' : d; }); }
  function lineAt(tree, at){
    var n = tree; rungs(at).forEach(function(k){ n = n && typeof n === 'object' ? n[k] : undefined; });
    while (n && typeof n === 'object') n = n._;
    return typeof n === 'string' ? n : '';
  }
  function cut(tree, at){
    var path = [tree], ks = rungs(at);
    for (var i = 0; i < ks.length; i++){ var n = path[i][ks[i]]; if (n === undefined) return; path.push(n); if (i < ks.length - 1 && (!n || typeof n !== 'object')) return; }
    var last = path[ks.length];
    if (last && typeof last === 'object' && Object.keys(last).some(function(k){ return k !== '_'; })){ delete last._; return; }      // something else stands beneath it
    for (i = ks.length - 1; i >= 0; i--){ delete path[i][ks[i]]; if (Object.keys(path[i]).length) break; }
  }
  function signer(ask){
    return voice().then(function(V){
      var name = clean(ask || kept() || (V.name && V.name()) || '');
      if (!name) name = clean(window.prompt('Your name on the beach, to say who began it:', '') || '');
      if (!name) return '';
      if (keyed(name)) return name;
      /* a name new to the beach is given a key here; one that stands is asked for its own, once */
      return V.enter({ field: FIELD, name: name, intro: intro(name) }).then(function(r){
        if (r && r.ok && !r.standing) return r.name || name;
        if (r && r.ok) return V.wear({ name: name, ask: true }).then(function(w){ if (w && w.ok) return w.name || name; if (w && w.quiet) return ''; throw new Error((w && w.error) || 'that key isn’t ' + name + '’s'); });
        if (!r || r.quiet) return '';
        throw new Error(r.error || 'the beach didn’t answer');
      });
    });
  }
  function put(fam, at, name, place){
    return voice().then(function(V){
      return V.say({ field: FIELD, at: at, name: name, intro: intro(name),
        text: (place ? place.words + ' · ' : '') + 'began the talk, ' + fam + (place ? ' — at ' + EARTH + place.a : '') });
    }).then(function(r){ return r || { ok: false }; }, function(e){ return { ok: false, error: e && e.message }; });
  }
  function off(fam, at, name){
    return shelf(name).then(function(tree){
      if (!tree || lineAt(tree, at).indexOf(fam) < 0) return { ok: true, name: name };
      return voice().then(function(V){ return V.say({ field: FIELD, at: at, name: name, text: 'a name taken off' }); }).then(function(r){
        if (!r || !r.ok) return r || { ok: false };
        return Promise.all([shelf(name), keyOf(name)]).then(function(x){
          cut(x[0], at);
          return fetch(BEACH, { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ block: FIELD + ':' + name, content: x[0], secret: x[1], confirm: true }) });
        }).then(function(w){ return w.ok ? { ok: true, name: name } : { ok: false, name: name, error: 'your name’s off it, and a line that says so still stands (' + w.status + ')' }; });
      });
    }).catch(function(e){ return { ok: false, error: e && e.message }; });
  }
  window.convoShelf = { named: kept, keep: keep, signer: signer, put: put, off: off, keyed: keyed };
})();
