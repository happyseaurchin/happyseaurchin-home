/* puppets.js: the paper theatre. Every figure is cut from flat paper and laid in layers, each with its own small shadow, and
 * nothing here is a photograph, a film or a picture made by a machine. Moving parts carry a class the page's CSS moves.
 *   Paper.sign(words)      the garden sign, the house and the sleigh going over: the front of the page
 *   Paper.sleigh()         Father Christmas at the front of the sleigh, as somebody sitting on a reindeer would see him
 *   Paper.desk(look)       an elf at a sorting desk; the look is a number, so each desk's elf is its own
 *   Paper.icon(k)          the nine reasons for wanting a thing, and a few other small cut-outs */
(function (root) {
  'use strict';
  const C = { night: '#0b2a2c', pine: '#2c6a4d', pine2: '#1d4d38', berry: '#b4243a', berry2: '#861629', berry3: '#d1475a', cream: '#fff3da', cream2: '#ecd5a8', cream3: '#d2b27a', gold: '#d8a443', gold2: '#a87722', ink: '#1c2b2a', skin: '#eeb08a', rose: '#dc7f66', wood: '#4a2c22', wood2: '#6d4433', paper: '#f6e6c4', snow: '#e9f3ee', snow2: '#bcd8d2' };
  /** A piece of paper: its shadow, then itself. */
  const cut = (d, fill, o = {}) => `<path d="${d}" transform="translate(${o.x ?? 1.5} ${o.y ?? 3})" fill="#062022" opacity="${o.s ?? 0.28}"/><path d="${d}" fill="${fill}"${o.a ? ' ' + o.a : ''}/>`;
  const line = (d, c, w = 2, a = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${a}/>`;
  const dot = (x, y, r, c, a = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${a}/>`;
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const stars = (n, w, h, r0 = 0.7) => { seed = 7; let s = ''; for (let i = 0; i < n; i++) { const x = rnd() * w, y = rnd() * h, r = r0 + rnd() * 1.3; s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="#fff3da" class="${i % 3 ? 'st' : 'st tw'}" style="animation-delay:${(-rnd() * 6).toFixed(1)}s"/>`; } return s; };
  const holly = (x, y, k = 1, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${cut('M0 0C-5 -9 -13 -8 -17 -14C-20 -8 -28 -10 -31 -6C-27 -2 -29 5 -24 8C-18 5 -12 10 -8 5C-5 5 -2 3 0 0Z', C.pine, { y: 1.5 })}${cut('M0 0C4 -9 12 -9 15 -15C19 -9 27 -12 30 -8C27 -3 29 3 25 7C18 5 13 10 8 5C5 5 2 3 0 0Z', '#3a7f5e', { y: 1.5 })}${line('M-2 -1L-25 -3M2 -1L25 -5', C.pine2, 1.2)}${dot(-3, 1, 4.6, C.berry)}${dot(4, 2, 4.6, C.berry3)}${dot(1, -5, 4.4, C.berry)}${dot(-4, 0, 1.2, '#fff', 'opacity=".6"')}</g>`;
  const pine = (x, y, k, c1, c2) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-4 0h8v-12h-8z" fill="${C.wood}"/>${cut('M0 -104L-15 -76L-8 -78L-24 -50L-14 -52L-34 -12Q0 -2 34 -12L14 -52L24 -50L8 -78L15 -76Z', c1, { x: 1, y: 2 })}<path d="M0 -104L15 -76L8 -78L24 -50L14 -52L34 -12Q18 -7 0 -7Z" fill="${c2}"/><path d="M0 -104L-7 -91Q0 -95 7 -91ZM-13 -69Q0 -62 13 -69L10 -74Q0 -68 -10 -74ZM-21 -43Q0 -33 21 -43L17 -48Q0 -39 -17 -48Z" fill="${C.snow}" opacity=".9"/></g>`;

  // ── a small sleigh, seen from the side, for the sky ──
  const deer = (x, y, d) => `<g transform="translate(${x} ${y})"><g class="hop" style="animation-delay:${d}s"><path d="M0 0C6 -4 16 -4 21 -1L27 -8C26 -11 29 -14 32 -12L38 -9L36 -6L30 -5L26 3C24 7 6 7 2 5Z" fill="${C.wood}"/><path d="M3 4L-3 12M6 5L4 14M20 4L27 11M22 4L31 8M31 -12L29 -19M33 -12L35 -19M30 -16L26 -19M34 -16L38 -19" stroke="${C.wood}" stroke-width="1.7" stroke-linecap="round" fill="none"/></g></g>`;
  const flying = () => `<g class="fly">${line('M44 4C62 -4 78 -5 96 -7', C.cream2, 0.8)}${deer(50, 2, 0)}${deer(92, -3, -0.35)}<g><path d="M-6 -12C2 -8 12 -6 20 -8C30 -10 34 -4 40 -10C46 -10 46 -2 40 2C34 8 6 9 0 5C-5 1 -8 -6 -6 -12Z" fill="${C.pine2}"/><path d="M-4 13C10 16 34 15 46 11C52 9 52 3 47 4" stroke="${C.gold}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M8 8L6 14M32 7L34 13" stroke="${C.gold}" stroke-width="1.5"/><path d="M-5 -10C-12 -24 6 -30 10 -14C11 -9 4 -6 -5 -10Z" fill="${C.wood2}"/><path d="M12 -7C12 -20 18 -25 22 -25C27 -25 31 -18 30 -7Z" fill="${C.berry}"/><circle cx="22" cy="-25" r="5" fill="${C.skin}"/><path d="M17 -25C17 -33 27 -33 27 -26L30 -22L25 -27Z" fill="${C.berry2}"/><path d="M19 -22C19 -12 28 -13 27 -23C24 -20 21 -20 19 -22Z" fill="${C.cream}"/></g></g>`;

  const flyer = () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-14 -38 146 62" width="438" height="186">${flying()}</svg>`;

  const flakes = () => { seed = 11; let s = ''; for (let i = 0; i < 60; i++) s += `<circle cx="${(-420 + rnd() * 1300).toFixed(0)}" cy="0" r="${(1.1 + rnd() * 1.9).toFixed(1)}" fill="#fffaf0" opacity="${(0.45 + rnd() * 0.5).toFixed(2)}" class="flake" style="animation-duration:${(9 + rnd() * 11).toFixed(1)}s;animation-delay:${(-rnd() * 20).toFixed(1)}s"/>`; return s; };

  function sign(a, b, c) {
    return `<svg viewBox="0 0 400 560" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
<defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c3336"/><stop offset=".42" stop-color="#2b6d69"/><stop offset=".68" stop-color="#d59a78"/><stop offset=".8" stop-color="#f3cf9a"/></linearGradient><radialGradient id="win"><stop offset="0" stop-color="#ffe7a8" stop-opacity=".9"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient></defs>
<rect x="-600" y="-400" width="1600" height="1000" fill="url(#sg)"/><g transform="translate(-600 0)">${stars(150, 1600, 270)}</g>
<g class="cross"><path d="M-420 196C-240 150 -120 262 0 214C90 184 130 164 196 182" fill="none" stroke="${C.berry}" stroke-width="2" stroke-linecap="round"/><g transform="translate(196 178) rotate(-7) scale(1.22)">${flying()}</g></g>
<path d="M-600 372C-460 318 -330 350 -210 334C-80 316 0 340 90 322C200 300 280 336 400 318C560 296 700 350 1000 322V600H-600Z" fill="#8db8ae"/>
<path d="M-600 398C-440 360 -300 386 -160 366C-40 350 40 372 150 352C260 334 340 366 450 350C620 328 760 380 1000 350V600H-600Z" fill="${C.snow2}"/>
${pine(-60, 392, 0.9, '#1f5a48', '#2d6f5a')}${pine(8, 384, 0.66, '#1f5a48', '#2d6f5a')}${pine(348, 372, 0.62, '#1f5a48', '#2d6f5a')}${pine(392, 386, 0.95, '#174a3a', '#25604b')}${pine(470, 392, 0.7, '#1f5a48', '#2d6f5a')}${pine(-190, 396, 0.74, '#1f5a48', '#2d6f5a')}${pine(-260, 402, 1.02, '#174a3a', '#25604b')}${pine(600, 398, 0.98, '#174a3a', '#25604b')}${pine(668, 388, 0.68, '#1f5a48', '#2d6f5a')}
<circle cx="72" cy="318" r="78" fill="url(#win)" class="house1"/>
<g transform="translate(18 246) scale(1.06)">${cut('M8 44H96V104H8Z', '#7c4a3a')}${cut('M72 6H86V34H72Z', '#633728')}${cut('M-6 50L52 4L110 50Q82 40 52 42Q22 40 -6 50Z', C.snow)}<path d="M70 4Q79 -2 88 4V9H70Z" fill="${C.snow}"/><rect x="42" y="58" width="26" height="26" rx="2" fill="#4a3a36"/><rect x="42" y="58" width="26" height="26" rx="2" fill="#ffd98f" class="house1"/><path d="M55 58V84M42 71H68" stroke="#633728" stroke-width="2.4"/><path d="M47 84C47 74 51 71 54 71C58 71 61 75 61 84Z" fill="#633728" opacity=".75"/><circle cx="54" cy="69" r="4.6" fill="#633728" opacity=".75"/><path d="M14 72H30V104H14Z" fill="${C.pine2}"/><circle cx="22" cy="82" r="5" fill="none" stroke="${C.berry}" stroke-width="2.6"/></g>
<path d="M-600 424C-420 388 -260 420 -120 402C10 386 90 396 200 392C330 388 420 408 560 392C720 376 860 420 1000 396V700H-600Z" fill="${C.snow}"/>
<path d="M-600 500C-380 470 -240 500 -80 486C60 474 120 506 220 498C330 490 440 470 600 488C760 506 860 480 1000 492V700H-600Z" fill="#fffaf0" opacity=".75"/>
<g class="board"><g transform="translate(208 446)">${cut('M-8 0L-7 118Q0 122 8 118L7 0Z', C.wood)}${cut('M-142 -92L140 -100Q146 -64 143 -24Q146 10 141 30L-138 36Q-146 6 -142 -28Q-146 -62 -142 -92Z', '#f4dcae')}<path d="M-142 -28Q0 -36 143 -30M-141 4Q0 0 144 -2" stroke="#d9b87c" stroke-width="1.4" fill="none"/>${dot(-126, -70, 3, C.wood2)}${dot(126, -76, 3, C.wood2)}${dot(-124, 20, 3, C.wood2)}${dot(126, 14, 3, C.wood2)}
<path d="M-142 -92L140 -100Q141 -96 142 -91Q60 -99 20 -88Q-40 -98 -90 -85Q-120 -92 -143 -84Z" fill="#fffaf0"/>
<g font-family="Londrina, 'Arial Narrow', sans-serif" text-anchor="middle" fill="${C.berry}"><text y="-48" font-size="39">${a}</text><text y="-11" font-size="39">${b}</text><text y="24" font-size="29" fill="${C.ink}">${c}</text></g></g>${holly(316, 346, 0.95, 14)}</g>
<path d="M150 556Q168 536 192 544Q208 532 230 544Q250 538 264 556Q206 572 150 556Z" fill="#fffaf0"/>
${flakes()}
</svg>`;
  }

  // ── Father Christmas at the front of the sleigh ──
  function sleigh() {
    const curl = (x, y, f) => `<g transform="translate(${x} ${y}) scale(${f} 1)">${line('M2 34C-26 28 -34 -6 -12 -18C6 -27 22 -8 10 2C2 8 -7 0 -2 -6', '#062022', 9, 'opacity=".3" transform="translate(1.5 3)"')}${line('M2 34C-26 28 -34 -6 -12 -18C6 -27 22 -8 10 2C2 8 -7 0 -2 -6', C.gold, 7.5)}${line('M-1 31C-24 25 -30 -5 -11 -15', '#f1cd7c', 2)}</g>`;
    const antler = (f) => `<g transform="scale(${f} 1)">${line('M12 -16C18 -34 14 -50 28 -66M16 -36C26 -40 34 -38 42 -46M20 -50C14 -58 14 -64 8 -70', C.wood, 7)}</g>`;
    const nod = (x, y, k, d, eyes) => `<g transform="translate(${x} ${y}) scale(${k})"><g class="nod" style="animation-delay:${d}s">${antler(1)}${antler(-1)}<path d="M-20 -10C-40 -18 -48 -8 -44 0C-38 4 -28 4 -20 0Z" fill="${C.wood2}"/><path d="M20 -10C40 -18 48 -8 44 0C38 4 28 4 20 0Z" fill="${C.wood2}"/>${cut('M-24 4C-26 -20 -12 -26 0 -26C12 -26 26 -20 24 4C24 26 16 60 0 60C-16 60 -24 26 -24 4Z', '#7d5140')}<path d="M-9 -25C-6 -6 6 -6 9 -25Z" fill="${C.cream2}" opacity=".7"/>${eyes ? `<g class="blink2">${dot(-12, 6, 3.4, C.ink)}${dot(12, 6, 3.4, C.ink)}${dot(-11, 5, 1, '#fff')}${dot(13, 5, 1, '#fff')}</g>` : ''}</g></g>`;
    const cloud = (x, y, k, o, cl) => `<g class="${cl}"><path transform="translate(${x} ${y}) scale(${k})" d="M-70 14C-84 14 -86 -4 -70 -6C-70 -22 -46 -26 -38 -14C-30 -34 4 -34 10 -14C22 -26 44 -18 42 -4C60 -6 64 14 48 14Z" fill="#fff3da" opacity="${o}"/></g>`;
    return `<svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
<defs><linearGradient id="fs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c3336"/><stop offset=".55" stop-color="#2d716c"/><stop offset="1" stop-color="#c98f72"/></linearGradient><radialGradient id="moon"><stop offset=".7" stop-color="#ffe9bd"/><stop offset="1" stop-color="#f7d28f"/></radialGradient><radialGradient id="halo"><stop offset=".3" stop-color="#ffe7a8" stop-opacity=".75"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient><radialGradient id="glb" cx=".38" cy=".34"><stop offset="0" stop-color="#3b8a86"/><stop offset="1" stop-color="#0d3a3e"/></radialGradient></defs>
<rect x="-800" y="-500" width="2000" height="1000" fill="url(#fs)"/><g transform="translate(-400 -120)">${stars(120, 1200, 420)}</g>
<circle cx="180" cy="150" r="142" fill="#ffe9bd" opacity=".13"/><circle cx="180" cy="150" r="116" fill="url(#moon)"/><path d="M118 92a12 9 0 1 0 1 0ZM236 206a16 12 0 1 0 1 0ZM232 88a7 5 0 1 0 1 0Z" fill="#eebf7c" opacity=".55"/>
${cloud(30, 216, 1.1, 0.5, 'cl1')}${cloud(380, 252, 1.35, 0.42, 'cl2')}${cloud(-150, 120, 1, 0.3, 'cl2')}${cloud(560, 110, 1.2, 0.3, 'cl1')}
<g class="ride">
${cut('M16 352C2 300 22 250 60 240C110 226 252 226 302 240C340 250 360 300 346 352Z', C.pine2)}<path d="M28 346C18 304 34 260 66 251C112 238 250 238 296 251C328 260 344 304 334 346" fill="none" stroke="${C.gold}" stroke-width="3"/>
<g class="fc">
${cut('M60 352C58 288 84 250 128 236L236 236C280 250 306 288 304 352Z', C.berry)}<path d="M128 236C112 262 104 300 104 352H60C58 288 84 250 128 236Z" fill="${C.berry2}" opacity=".55"/><path d="M236 236C252 262 260 300 260 352H304C306 288 280 250 236 236Z" fill="${C.berry2}" opacity=".35"/>
<g class="head">
${cut('M108 240C88 172 104 78 182 66C260 78 276 172 256 240C236 262 128 262 108 240Z', C.berry)}<path d="M182 66C120 80 104 160 118 236L108 240C88 172 104 78 182 66Z" fill="${C.berry3}" opacity=".5"/>
${cut('M122 236C98 206 104 122 134 102Q142 88 158 92Q170 80 184 88Q200 80 210 92Q226 90 232 104C260 124 266 206 242 236Q232 246 222 234L224 130Q182 98 140 130L142 234Q132 246 122 236Z', C.cream)}
<path d="M136 156C136 116 156 104 182 104C208 104 228 116 228 156C228 196 208 214 182 214C156 214 136 196 136 156Z" fill="${C.skin}"/><path d="M136 150C140 118 160 108 182 108C204 108 224 118 228 150C214 128 150 128 136 150Z" fill="#d98f69" opacity=".45"/>
${dot(155, 176, 12, C.rose, 'opacity=".75"')}${dot(209, 176, 12, C.rose, 'opacity=".75"')}
<g class="eyes"><g class="blink">${dot(164, 156, 4.8, C.ink)}${dot(200, 156, 4.8, C.ink)}${dot(165.6, 154.2, 1.5, '#fff')}${dot(201.6, 154.2, 1.5, '#fff')}</g></g>${line('M150 152Q146 150 144 147M151 157Q147 158 143 157M214 152Q218 150 220 147M213 157Q217 158 221 157', '#c97f5c', 1.6)}
${line('M148 166A16 12 0 0 0 180 166M184 166A16 12 0 0 0 216 166M148 166H180M184 166H216M180 167Q182 164 184 167', C.gold2, 2.2)}
<g class="brow">${cut('M146 143Q152 130 168 135Q176 136 177 143Q168 140 162 143Q154 141 146 143Z', C.cream, { y: 1.5 })}${cut('M218 143Q212 130 196 135Q188 136 187 143Q196 140 202 143Q210 141 218 143Z', C.cream, { y: 1.5 })}</g>
<path class="mouth" d="M172 196Q182 192 192 196Q190 205 182 205Q174 205 172 196Z" fill="#6b2327"/>
<g class="beard">${cut('M131 164C112 214 116 262 134 288Q138 306 152 300Q158 320 172 308Q182 326 193 309Q206 320 213 301Q228 304 231 287C248 262 252 214 233 164C232 190 214 200 201 199Q192 210 182 210Q172 210 163 199C150 200 132 190 131 164Z', C.cream)}<path d="M233 164C252 214 248 262 231 287Q228 304 213 301Q206 320 193 309Q188 317 183 317C214 290 232 240 226 184Q232 176 233 164Z" fill="${C.cream2}"/>
${line('M140 214Q138 246 150 270M158 222Q154 256 166 288M182 226Q178 258 184 296M206 222Q208 254 198 288M224 214Q226 244 214 270', C.cream3, 2.2)}${line('M147 284q6 6 12 0M174 298q7 7 14 0M204 286q6 6 12 -1', C.cream3, 2)}</g>
<g class="tash">${cut('M182 184C170 178 160 186 150 186C142 188 136 182 134 176C132 196 148 206 162 202C172 200 180 194 182 190C184 194 192 200 202 202C216 206 232 196 230 176C228 182 222 188 214 186C204 186 194 178 182 184Z', '#fffaf0', { y: 2 })}</g>
${cut('M170 172Q170 162 182 162Q194 162 194 172Q195 183 182 183Q169 183 170 172Z', '#e58d6e', { y: 1.5, s: 0.18 })}${dot(178, 168, 2.6, '#fff', 'opacity=".5"')}
${holly(182, 82, 1.05, 4)}
</g>
<g class="armL">${cut('M92 268C64 282 44 312 52 338C60 352 84 350 92 338C104 320 116 296 118 282Z', C.berry)}${cut('M48 326C58 318 82 322 92 332L88 346C76 340 58 338 46 342Z', C.cream)}${cut('M44 342C40 356 50 366 62 366C76 366 88 360 86 346C74 338 54 336 44 342Z', C.pine)}</g>
<g class="armR">${cut('M272 268C300 278 316 300 312 326C306 342 284 342 274 332C262 318 250 296 246 282Z', C.berry)}${cut('M316 314C306 308 282 316 274 326L280 338C290 332 306 328 318 330Z', C.cream)}${cut('M318 330C324 344 314 356 302 356C288 358 276 350 278 338C288 328 308 324 318 330Z', C.pine)}</g>
</g>
${cut('M10 350C40 334 110 328 181 328C252 328 322 334 352 350C366 376 360 420 352 440H10C2 420 -4 376 10 350Z', C.pine)}<path d="M22 360C60 346 120 341 181 341C242 341 302 346 340 360" fill="none" stroke="${C.gold}" stroke-width="3.4" stroke-linecap="round"/><path d="M181 341C242 341 302 346 340 360L352 440H181Z" fill="${C.pine2}" opacity=".3"/>
<g class="map">${cut('M112 330C140 324 226 324 256 331L262 384Q236 378 212 386Q186 378 160 387Q134 380 108 386Z', C.paper)}<path d="M146 327L144 382M184 326L186 380M222 327L226 383" stroke="#d9bd85" stroke-width="1.4"/><path d="M122 372C136 350 150 366 162 350S196 372 208 352S238 366 248 344" fill="none" stroke="${C.berry}" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="1 6"/><path d="M121 366l6-5 6 5v7h-12zM202 347l6-5 6 5v7h-12zM241 340l6-5 6 5v7h-12z" fill="${C.ink}"/><path d="M125 367h4v4h-4zM206 348h4v4h-4zM245 341h4v4h-4z" fill="#ffd98f"/></g>
${line('M52 362C40 380 60 396 78 410M58 366C54 384 100 398 128 414M306 356C322 372 300 392 280 408', C.gold2, 3)}
${curl(14, 322, 1)}
<g><path d="M346 356C372 300 374 210 352 146C344 122 322 116 312 130" fill="none" stroke="#062022" stroke-width="10" opacity=".28" transform="translate(2 3)" stroke-linecap="round"/><path d="M346 356C372 300 374 210 352 146C344 122 322 116 312 130" fill="none" stroke="${C.gold}" stroke-width="8" stroke-linecap="round"/></g>
<g class="lamp" data-open="round"><circle cx="312" cy="196" r="92" fill="url(#halo)" class="glow"/><path d="M312 130V154" stroke="${C.gold2}" stroke-width="2.4"/>${cut('M302 158Q312 148 322 158L320 164H304Z', C.gold)}<circle cx="312" cy="200" r="39" fill="url(#glb)"/><g fill="#5fae9f"><path d="M290 178Q300 168 312 172Q316 180 306 184Q304 194 296 194Q286 190 290 178Z"/><path d="M316 190Q330 182 340 192Q344 206 334 214Q326 210 324 200Q316 198 316 190Z"/><path d="M296 204Q306 204 306 214Q302 226 298 228Q288 216 296 204Z"/></g><g fill="#fff3da" class="pricks">${[[296, 180], [303, 176], [300, 188], [326, 192], [334, 200], [330, 208], [300, 212], [321, 196], [309, 179]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="1.7" class="tw" style="animation-delay:${-i * 0.7}s"/>`).join('')}</g><ellipse cx="299" cy="184" rx="10" ry="7" fill="#fff" opacity=".12"/>${cut('M304 236H320L318 243H306Z', C.gold, { y: 1.5 })}${line('M312 243V252', C.berry, 3)}</g>
</g>
${nod(66, 392, 0.86, 0, true)}${nod(300, 408, 0.9, -1.1, false)}
</svg>`;
  }

  // ── an elf at a sorting desk ──
  function desk(look = 0) {
    const pick = (i, l) => l[(look >>> i) % l.length], cheek = pick(0, [C.rose, '#c96a4e', '#9c4a3c', '#8a3f38']);
    const skin = pick(0, ['#f0bd94', '#d79a6e', '#a9704a', '#7c4d33']), dark = pick(0, ['#d9976b', '#b97a50', '#865234', '#5d3723']), hair = pick(2, ['#7a3b22', '#2c211d', '#c98a3d', '#5b3a2a', '#d9c4a0']), hat = pick(5, [C.pine, C.berry, '#2f7a78', '#b8702c', '#6a3f63']), hat2 = pick(5, [C.pine2, C.berry2, '#1f5a5a', '#8f521b', '#4c2a48']), specs = (look >>> 9) % 3 === 0, freck = (look >>> 11) % 2, flip = (look >>> 12) % 2 ? -1 : 1, tuft = (look >>> 13) % 3;
    seed = (look % 9999) + 3;
    const hole = (x, y) => { let s = `<path d="M${x} ${y}h52v36h-52z" fill="#3a2119"/>`; const n = 1 + Math.floor(rnd() * 3); for (let i = 0; i < n; i++) { const e = x + 6 + i * 13, t = (rnd() * 14 - 7).toFixed(1); s += `<g transform="rotate(${t} ${e + 10} ${y + 30})"><path d="M${e} ${y + 10 + i * 2}h22v26h-22z" fill="${i % 2 ? C.cream2 : C.cream}"/><path d="M${e} ${y + 10 + i * 2}l11 9 11 -9" fill="none" stroke="${C.cream3}" stroke-width="1.4"/>${rnd() > 0.55 ? dot(e + 11, y + 20 + i * 2, 2.6, C.berry) : ''}</g>`; } return s + `<path d="M${x - 3} ${y + 36}h58v5h-58z" fill="#8f5b42"/>`; };
    return `<svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
<defs><linearGradient id="dk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8a760"/><stop offset="1" stop-color="#8f4a35"/></linearGradient><radialGradient id="lm"><stop offset="0" stop-color="#fff0bd" stop-opacity=".95"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient></defs>
<rect x="-600" y="-200" width="1600" height="600" fill="url(#dk)"/>
${cut('M196 8H384V160H196Z', '#6d4030')}${[0, 1, 2].map((r) => [0, 1, 2].map((c) => hole(205 + c * 60, 18 + r * 46)).join('')).join('')}
<g transform="translate(-196 0)">${cut('M196 40H300V160H196Z', '#6d4030')}${[0, 1].map((r) => hole(214, 52 + r * 48)).join('')}</g>
<circle cx="86" cy="104" r="120" fill="url(#lm)"/>
<g>${cut('M80 196V138Q80 128 92 126L112 122', 'none')}${line('M84 206V146Q84 122 104 118', C.gold, 5)}${cut('M88 92L128 104L116 134L76 122Z', C.pine)}<path d="M76 122L116 134L112 140Q92 142 76 122Z" fill="#fff0bd"/></g>
<g class="elf"><g transform="translate(172 40) scale(${flip * 0.84} 0.84)">
${cut('M-54 262C-56 214 -34 194 0 194C34 194 56 214 54 262Z', hat)}${cut('M-34 198Q-22 214 -14 202Q-6 220 0 204Q8 220 14 202Q24 214 34 198Q18 184 0 184Q-18 184 -34 198Z', C.cream, { y: 2 })}
<g class="head">
${cut('M-36 132C-60 116 -82 120 -92 108C-88 140 -66 156 -36 152Z', skin)}<path d="M-42 138C-58 128 -72 128 -80 120C-76 136 -62 146 -42 146Z" fill="${dark}" opacity=".6"/>${cut('M36 132C60 116 82 120 92 108C88 140 66 156 36 152Z', skin)}<path d="M42 138C58 128 72 128 80 120C76 136 62 146 42 146Z" fill="${dark}" opacity=".6"/>
${cut('M-38 134C-38 100 -22 88 0 88C22 88 38 100 38 134C38 168 20 188 0 188C-20 188 -38 168 -38 134Z', skin)}
${dot(-20, 154, 8, cheek, 'opacity=".55"')}${dot(20, 154, 8, cheek, 'opacity=".55"')}${freck ? [-24, -18, -21, 18, 24, 21].map((x, i) => dot(x, 148 + (i % 3) * 3, 1.1, dark)).join('') : ''}
<g class="blink">${dot(-13, 138, 4, C.ink)}${dot(13, 138, 4, C.ink)}${dot(-11.8, 136.6, 1.3, '#fff')}${dot(14.2, 136.6, 1.3, '#fff')}</g>${line('M-20 127Q-14 123 -7 126M20 127Q14 123 7 126', hair, 3)}
${specs ? line('M-22 138a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M4 138a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M-4 137Q0 134 4 137', C.gold2, 2) : ''}
<path d="M-4 150Q0 142 5 150Q2 154 -4 150Z" fill="${dark}"/><path class="mouth" d="M-12 163Q0 168 12 163Q8 175 0 175Q-8 175 -12 163Z" fill="#6b2327"/>
${tuft === 0 ? cut('M-34 114Q-30 98 -16 104Q-6 94 4 104Q16 96 24 106Q34 104 36 116Q20 100 0 104Q-20 102 -34 114Z', hair, { y: 1.5 }) : tuft === 1 ? cut('M-40 128Q-46 100 -20 100Q-30 112 -30 124ZM40 128Q46 100 20 100Q30 112 30 124Z', hair, { y: 1.5 }) : ''}
${cut('M-42 112C-34 60 -8 34 40 18C62 12 84 26 86 48C74 38 58 40 50 56C44 74 42 92 42 112Q0 96 -42 112Z', hat)}<path d="M40 18C62 12 84 26 86 48C74 38 58 40 50 56C44 74 42 92 42 112Q34 108 26 107C28 80 34 50 54 34Q50 24 40 18Z" fill="${hat2}"/>${cut('M-46 114Q0 94 46 114L44 100Q0 82 -44 100Z', C.cream, { y: 2 })}<g class="bob">${dot(86, 52, 8, C.gold)}${line('M82 54Q86 58 90 54', C.gold2, 1.6)}</g>
</g></g></g>
${cut('M-600 222H1000V300H-600Z', '#5a3326', { y: -3 })}<path d="M-600 222H1000V228H-600Z" fill="#8f5b42"/>
<g>${cut('M232 206L300 200L306 226L236 230Z', C.cream)}${line('M242 212L290 208M243 218L284 215', C.cream3, 2)}<path d="M268 196l5-4 5 4v6h-10z" fill="${C.berry}"/>${cut('M318 208H338V226H318Z', C.ink)}<g class="quill">${line('M328 210Q342 178 362 160', C.cream2, 2)}<path d="M336 194Q340 168 366 154Q366 180 342 192Z" fill="${C.cream}"/></g></g>
</svg>`;
  }

  // ── small cut-outs, 48 square ──
  const I = {
    1: `${dot(26, 27, 14, C.ink)}${dot(26, 27, 9.5, C.cream)}${line('M26 18V36M17 27H35M20 21L32 33M32 21L20 33', C.ink, 1.8)}${dot(26, 27, 3, C.berry)}${line('M3 20H10M1 27H9M4 34H11', C.berry, 3)}`,
    2: `<path d="M8 40L26 20L31 25L13 44Q9 45 8 40Z" fill="${C.wood2}"/><path d="M20 14L30 5Q36 3 40 8L45 13L38 20L35 17L31 25L24 19Z" fill="${C.ink}"/><path d="M30 34h12v10h-12z" fill="${C.berry}"/><path d="M33 34a3 3 0 0 1 6 0" fill="${C.berry2}"/>`,
    3: `${dot(16, 14, 7, C.wood2)}${dot(33, 16, 6.4, '#a9704a')}<path d="M4 44C4 28 10 23 16 23C22 23 25 27 26 32C27 28 30 25 34 25C40 25 45 31 45 44Z" fill="${C.pine}"/><path d="M4 44C4 28 10 23 16 23C23 23 28 30 28 44Z" fill="${C.berry}"/>`,
    4: `${dot(36, 12, 7, C.gold)}<path d="M20 5L8 23H13L4 37H18V45H23V37H36L28 23H32Z" fill="${C.pine}"/><path d="M2 45Q24 39 46 45Z" fill="${C.ink}"/>`,
    5: `<path d="M24 24C18 12 5 15 7 25C9 33 18 38 24 43C30 38 39 33 41 25C43 15 30 12 24 24Z" fill="${C.berry}"/><g fill="${C.cream}"><ellipse cx="24" cy="31" rx="5" ry="4"/><circle cx="17.4" cy="26" r="2.2"/><circle cx="21.6" cy="23.4" r="2.2"/><circle cx="26.4" cy="23.4" r="2.2"/><circle cx="30.6" cy="26" r="2.2"/></g>`,
    6: `${dot(20, 20, 15, C.ink)}${dot(20, 20, 10.5, '#8fc7bd')}<path d="M13 16Q17 11 23 12" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M29 33L33 29L45 41Q45 46 40 45Z" fill="${C.wood2}"/>`,
    7: `<path d="M6 36L4 14L15 24L24 8L33 24L44 14L42 36Z" fill="${C.gold}"/><path d="M6 36H42V43H6Z" fill="${C.gold2}"/>${dot(4, 13, 3, C.berry)}${dot(24, 7, 3, C.berry)}${dot(44, 13, 3, C.berry)}${dot(24, 39.5, 2.2, C.cream)}${dot(14, 39.5, 2.2, C.cream)}${dot(34, 39.5, 2.2, C.cream)}`,
    8: `<path d="M17 8L41 3V31A7 6 0 1 1 36 26V13L22 16V37A7 6 0 1 1 17 32Z" fill="${C.ink}"/>${dot(9, 13, 2.4, C.berry)}${dot(7, 22, 1.8, C.gold)}`,
    9: `<path d="M8 18H34V34Q34 43 25 43H17Q8 43 8 34Z" fill="${C.berry}"/><path d="M34 22H38Q44 22 44 28T38 34H34" fill="none" stroke="${C.berry}" stroke-width="4"/><path d="M15 13Q12 9 15 5M22 13Q19 9 22 5M29 13Q26 9 29 5" stroke="${C.ink}" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M8 18H34V23H8Z" fill="${C.berry2}"/>`,
    gift: `<path d="M6 20H42V43H6Z" fill="${C.berry}"/><path d="M4 14H44V22H4Z" fill="${C.berry2}"/><path d="M21 14H27V43H21Z" fill="${C.gold}"/><path d="M24 14C14 14 10 4 17 4C22 4 24 10 24 14C24 10 26 4 31 4C38 4 34 14 24 14Z" fill="${C.gold}"/>`,
    cant: `<path d="M24 42C10 32 4 25 6 16C8 8 19 7 24 16C29 7 40 8 42 16C44 25 38 32 24 42Z" fill="none" stroke="${C.ink}" stroke-width="3.4" stroke-dasharray="5 5" stroke-linecap="round"/>`,
    else: `<path d="M24 6A18 16 0 1 0 24 38L24 45L33 36A18 16 0 0 0 24 6Z" fill="${C.pine}"/>${dot(16, 22, 2.8, C.cream)}${dot(24, 22, 2.8, C.cream)}${dot(32, 22, 2.8, C.cream)}`,
    wool: `${dot(23, 25, 17, C.berry)}${line('M9 18Q24 12 38 20M7 26Q22 18 40 28M11 34Q22 26 36 36M16 11Q14 26 22 41M28 9Q24 24 32 39', C.berry3, 2)}${line('M36 36Q44 44 46 38', C.berry, 3)}`,
    yes: line('M9 26L20 37L40 11', C.pine, 6), no: line('M12 12L36 36M36 12L12 36', C.berry, 6), bit: line('M8 26Q16 16 24 26T40 26', C.gold2, 6),
    home: `<path d="M5 24L24 7L43 24V44H5Z" fill="${C.pine}"/><path d="M2 25L24 5L46 25" stroke="${C.ink}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M19 28H29V44H19Z" fill="#ffd98f"/>`,
    friend: `${dot(24, 15, 8, C.wood2)}<path d="M8 44C8 30 16 25 24 25C32 25 40 30 40 44Z" fill="${C.berry}"/><path d="M36 10l3 3 5-6" stroke="${C.pine}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    alone: `<path d="M8 44V10H40V44Z" fill="${C.ink}"/><path d="M13 15H35V34H13Z" fill="#ffd98f"/><path d="M24 15V34M13 24H35" stroke="${C.ink}" stroke-width="2.6"/>${dot(18, 30, 3, C.wood2)}`,
    draw: `<path d="M8 40L12 28L34 6L42 14L20 36Z" fill="${C.gold}"/><path d="M34 6L42 14L38 18L30 10Z" fill="${C.berry}"/><path d="M8 40L12 28L20 36Z" fill="${C.cream2}"/><path d="M8 40L10 34L14 38Z" fill="${C.ink}"/>`,
    carrot: `<path d="M34 14C40 20 34 26 28 30L8 42C6 40 14 26 18 20C22 14 28 8 34 14Z" fill="#dd7b33"/><path d="M33 15Q34 4 28 3M34 15Q42 10 45 4M34 15Q44 14 46 17" stroke="${C.pine}" stroke-width="3.6" fill="none" stroke-linecap="round"/>`,
    drink: `<path d="M11 8H37L33 44H15Z" fill="#8fc7bd"/><path d="M12.4 20H35.6L33 44H15Z" fill="#3b8a86"/><path d="M11 8H37L36.6 12H11.4Z" fill="${C.ink}"/>`,
    pie: `<path d="M4 24Q24 8 44 24L38 40Q24 44 10 40Z" fill="${C.gold}"/><path d="M4 24Q24 8 44 24Q24 32 4 24Z" fill="#edc27a"/><path d="M24 15l2 4 4 .6-3 3 .8 4-3.8-2-3.8 2 .8-4-3-3 4-.6z" fill="${C.gold2}"/>`,
    where: `${dot(24, 24, 19, '#1f5a5a')}<path d="M12 14Q20 8 27 12Q28 18 20 20Q20 27 14 27Q8 22 12 14ZM28 22Q38 17 42 24Q41 34 33 36Q28 32 28 28Q25 25 28 22Z" fill="#7cc0ae"/>${dot(33, 25, 3.4, C.berry)}${line('M4 30Q18 44 33 25', C.berry, 2.4)}`,
    sack: `<path d="M16 15C4 24 2 44 14 45H36C47 43 44 24 32 15Z" fill="${C.wood2}"/><path d="M14 9Q24 14 34 9L31 16H17Z" fill="${C.cream3}"/><path d="M15 16H33" stroke="${C.berry}" stroke-width="3.4" stroke-linecap="round"/><path d="M19 26H30V37H19Z" fill="${C.cream}"/><path d="M22 30H27M22 33H26" stroke="${C.ink}" stroke-width="1.6"/>`,
    star: `<path d="M24 4L29.5 17.5L44 18.5L33 28L36.5 42.5L24 34.6L11.5 42.5L15 28L4 18.5L18.5 17.5Z" fill="${C.gold}"/><path d="M24 4L29.5 17.5L44 18.5L33 28L36.5 42.5L24 34.6Z" fill="${C.gold2}" opacity=".45"/>`,
    book: `<path d="M4 10Q14 6 24 12Q34 6 44 10V40Q34 36 24 42Q14 36 4 40Z" fill="${C.berry}"/><path d="M7 9Q16 6 24 11V38Q16 33 7 36Z" fill="${C.cream}"/><path d="M41 9Q32 6 24 11V38Q32 33 41 36Z" fill="${C.cream2}"/>`,
    ted: `${dot(12, 11, 6, C.wood2)}${dot(36, 11, 6, C.wood2)}${dot(24, 20, 15, '#a9704a')}${dot(24, 26, 6.5, C.cream2)}${dot(18.5, 17, 2, C.ink)}${dot(29.5, 17, 2, C.ink)}${dot(24, 24, 2.2, C.ink)}<path d="M12 36Q24 32 36 36L38 46H10Z" fill="#a9704a"/><path d="M14 34Q24 40 34 34L33 39Q24 43 15 39Z" fill="${C.berry}"/>`,
    coat: `<path d="M17 5H31L44 16L38 24L34 21V44H14V21L10 24L4 16Z" fill="${C.pine}"/><path d="M17 5L24 14L31 5" fill="${C.cream}"/><path d="M24 14V44" stroke="${C.pine2}" stroke-width="2"/>${dot(27.5, 22, 1.6, C.gold)}${dot(27.5, 30, 1.6, C.gold)}${dot(27.5, 38, 1.6, C.gold)}`,
    red: `<path d="M16 12H32L36 38H12Z" fill="${C.berry}"/>${dot(24, 26, 6, '#ffd98f')}<path d="M18 8H30V12H18Z" fill="${C.ink}"/><path d="M12 38H36V43H12Z" fill="${C.ink}"/>${line('M18 8Q24 0 30 8', C.ink, 2.4)}`,
  };
  const icon = (k, c = '') => `<svg class="ic ${c}" viewBox="0 0 48 48" aria-hidden="true">${I[k] || ''}</svg>`;
  root.Paper = { sign, sleigh, desk, icon, flyer, C };
})(typeof globalThis !== 'undefined' ? globalThis : this);
