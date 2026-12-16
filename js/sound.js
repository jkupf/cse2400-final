// The header's sound switch: one 30-second iTunes preview per era (data/sound.json), looped, crossfading as the story moves on.
// On by default, but browsers let sound start only from a user gesture: nothing is fetched and no AudioContext exists until the
// reader's first click, tap or key press anywhere on the page, which starts it (a click on the switch itself turns it off instead).
// No CDN imports here: this runs in the fallback too. A failure is logged, turns the switch back off and says so; it never adds no-3d.

const LEVEL = 0.35, FADE = 2; // quiet, under the reading; seconds of crossfade

export function initSound() {
  const html = document.documentElement;
  const button = document.querySelector('header .sound');
  const now = document.querySelector('header .now'); // the playing track, linked to its store page as Apple's terms ask
  const status = document.querySelector('header .sound-status');
  let on = true, ctx, eras, tracks, lookup, active = null, seen = 'opening';
  const players = {}; // era → { audio, gain, timer }, made the first time that era plays
  const pool = []; // audio elements made inside the first gesture, for iOS (see start)

  // The era that plays: html[data-era] where story.js sets it (3D), else the chapter or section on the centre line (also 3D
  // before the story has booted). The opening looks at Herod's Western Wall, so it plays Herodian; the strata keeps Ottoman, the layer
  // left whole on top, until the city as it stands rises (story.js sets html[data-today]) and today's track takes over.
  const current = () => {
    const d3 = !html.classList.contains('no-3d');
    const e = d3 && html.hasAttribute('data-today') ? 'today' : (d3 && html.dataset.era) || seen;
    // without 3D, the map and the sections after it play today's track
    return e === 'opening' ? 'herodian' : e in eras ? e : e === 'strata' ? 'ottoman' : 'today';
  };
  new MutationObserver(() => update()).observe(html, { attributes: true, attributeFilter: ['data-era', 'data-today'] });
  const io = new IntersectionObserver(entries => {
    for (const en of entries) if (en.isIntersecting) seen = en.target.dataset.era || en.target.id;
    update();
  }, { rootMargin: '-50% 0px -50% 0px' }); // the centre line, where story.js's triggers switch chapters too
  document.querySelectorAll('.chapter, #map, .more').forEach(el => io.observe(el));

  function fail(err) {
    console.error(err);
    if (on) toggle();
    status.textContent = 'Sound unavailable';
  }

  function player(era) {
    if (players[era]) return players[era];
    const url = tracks[era]?.previewUrl;
    if (!url) { console.error(`sound: no preview for ${era}`); return null; } // this era stays silent, the others play
    const audio = pool.pop() ?? new Audio();
    audio.loop = true;
    audio.preload = 'auto';
    audio.src = url;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    ctx.createMediaElementSource(audio).connect(gain).connect(ctx.destination); // a gain, since iOS ignores audio.volume
    return players[era] = { audio, gain, timer: 0 };
  }

  // A pause during a pending play() rejects it with AbortError (a preview still buffering when the reader scrolls on or leaves the
  // tab): only a real failure of the era now playing turns the switch off.
  const play = p => p.audio.play().catch(err => { if (err.name !== 'AbortError' && players[active] === p) fail(err); });

  // A linear ramp from wherever the gain is now, so a fade reversed mid-way picks up from there; an element is paused once silent.
  function fade(p, to) {
    const g = p.gain.gain, t = ctx.currentTime;
    clearTimeout(p.timer);
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(to, t + FADE);
    if (to) play(p);
    else p.timer = setTimeout(() => p.audio.pause(), FADE * 1000 + 100);
  }

  function update() {
    if (!on || !tracks) return;
    const era = current();
    if (era === active) return;
    active = era;
    for (const [e, p] of Object.entries(players)) if (e !== era) fade(p, 0);
    const p = player(era), t = tracks[era];
    if (p) fade(p, LEVEL);
    now.hidden = !p;
    // parentheticals dropped, to fit: #about has the full titles
    if (p) { now.href = t.trackViewUrl; now.textContent = `${t.trackName.replace(/\s*\(.*/, '')}, ${t.artistName}`; }
  }

  function toggle() {
    on = !on;
    button.setAttribute('aria-pressed', on);
    if (!on) {
      active = null;
      now.hidden = true;
      Object.values(players).forEach(p => fade(p, 0));
      return;
    }
    start();
  }

  function start() {
    status.textContent = '';
    ctx ??= new AudioContext(); // inside the gesture, so the context may start
    // iOS lets an element play later only if it was touched in a gesture, and play() comes after the lookup's await:
    // so the seven elements (one per entry in data/sound.json) are made and loaded here, inside the gesture (as howler.js unlocks its pool).
    if (!Object.keys(players).length && !pool.length) for (let i = 0; i < 7; i++) {
      const a = new Audio();
      a.crossOrigin = 'anonymous'; // before src, or Web Audio gets silence from the cross-origin preview
      a.load();
      pool.push(a);
    }
    ctx.resume();
    lookup ??= fetch('data/sound.json').then(r => r.json())
      .then(json => {
        eras = json;
        const ids = Object.values(json).map(e => e.id).join(',');
        return fetch(`https://itunes.apple.com/lookup?id=${ids}&country=US`);
      })
      .then(r => { if (!r.ok) throw new Error(`iTunes lookup: ${r.status}`); return r.json(); })
      .then(({ results }) => Object.fromEntries(Object.entries(eras).map(([era, { id }]) => [era, results.find(r => r.trackId === id)])))
      .catch(err => { lookup = null; throw err; }); // a later click tries again
    lookup.then(t => { tracks = t; update(); }, fail);
  }
  button.addEventListener('click', toggle);

  // The first gesture starts the sound that is on by default. A swipe's touchend or a scroll isn't a gesture the browser
  // counts (navigator.userActivation says so where supported), so those keep waiting for one that is.
  const gestures = ['pointerup', 'touchend', 'keydown'];
  function unlock(e) {
    if (navigator.userActivation && !navigator.userActivation.isActive) return;
    gestures.forEach(g => removeEventListener(g, unlock, true));
    if (on && !button.contains(e.target)) start();
  }
  gestures.forEach(g => addEventListener(g, unlock, true));

  // Silent in a hidden tab; back on return, only the era playing (anything mid-fade stays paused).
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) { Object.values(players).forEach(p => p.audio.pause()); ctx.suspend(); }
    else if (on) { ctx.resume(); if (players[active]) play(players[active]); }
  });

  if (location.search.includes('debug')) window.__sound = { players, get ctx() { return ctx; }, get active() { return active; } };
}
