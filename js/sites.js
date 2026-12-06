// The map's sites: every landmark in data/landmarks.json, by era, as buttons that open the detail panel (#site).
// No CDN imports here: in the fallback this list is the map, and over the scene it is the keyboard's way to every
// building's details (js/map.js also glides the map to the one picked).

const panel = document.getElementById('site');
let opener = null; // focus goes back here when the panel closes
// A row's optional photo. Made here, not in the markup: an <img> without src is invalid HTML.
const photo = Object.assign(new Image(720, 540), { className: 'photo', decoding: 'async', hidden: true });
panel.querySelector('.note').after(photo);

// "Herodian, 37 BCE to 70 CE", from the era timeline, so the dates live in one place.
export function eraLabel(era) {
  const a = document.querySelector(`.eras a[href="#${era}"]`);
  return a ? `${a.querySelector('.name').textContent}, ${a.querySelector('.dates').textContent}` : 'The city today';
}

export function showSite({ name, era, note, source, osm, until, image, alt }) {
  photo.hidden = !image;
  if (image) Object.assign(photo, { src: image, alt });
  panel.querySelector('h2').textContent = name || 'Unnamed building';
  panel.querySelector('.meta').textContent = eraLabel(era);
  const lost = until ? ' It no longer stands; the strata shows it in its own era\'s layer.' : ''; // `until`: the map shows the city as it stands
  panel.querySelector('.note').textContent = (note || (era === 'later' ? 'Part of the city as it stands, not dated here.' : '')) + lost;
  const link = panel.querySelector('a');
  const href = source || (/^(way|node|relation)\//.test(osm ?? '') ? `https://www.openstreetmap.org/${osm}` : '');
  link.hidden = !href;
  link.href = href;
  link.target = '_blank'; // set here, not in the markup: target and rel are invalid on an <a> without href
  link.rel = 'noopener';
  link.textContent = source ? 'Read the source' : 'See it on OpenStreetMap';
  if (!panel.contains(document.activeElement)) opener = document.activeElement;
  panel.hidden = false;
  panel.focus();
}

export function closeSite() {
  if (panel.hidden) return false;
  panel.hidden = true;
  // Back to what opened it, if it is still there to take focus; after a click on the map's canvas, the first era toggle.
  if (opener?.checkVisibility?.({ visibilityProperty: true }) && opener !== document.body) opener.focus();
  else document.querySelector('.map-ui:not([hidden]) input')?.focus();
  return true;
}

panel.querySelector('.close').addEventListener('click', closeSite);
// preventDefault tells the map (js/map.js) that this Escape was spent on the panel, not on leaving the map.
addEventListener('keydown', e => { if (e.key === 'Escape' && closeSite()) e.preventDefault(); });

// Fills .sites with one heading and list per era, in timeline order, then the city today's ("later" rows); returns every
// row, for the map's lookups. Hand-built rows without a module are extra footprints of a building listed once already,
// except in the city today, whose hand pieces (the Mughrabi Bridge) are built in js/city.js.
export async function loadSites() {
  const res = await fetch('data/landmarks.json');
  if (!res.ok) throw new Error(`data/landmarks.json: ${res.status}`);
  const rows = await res.json();
  const nav = document.querySelector('.sites');
  const groups = [...document.querySelectorAll('.eras a')].map(a => [a.hash.slice(1), a.querySelector('.name').textContent]);
  for (const [era, label] of [...groups, ['later', 'The city today']]) {
    const mine = rows.filter(r => r.era === era && (era === 'later' || !(r.build === 'hand' && !r.module)));
    if (!mine.length) continue;
    const h = document.createElement('h3');
    h.className = era;
    h.innerHTML = '<span class="name"></span>';
    h.firstChild.textContent = label;
    const ul = document.createElement('ul');
    for (const row of mine) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = row.name;
      button.dataset.row = rows.indexOf(row); // not the osm id, which a few rows share
      button.addEventListener('click', () => showSite(row));
      const li = document.createElement('li');
      li.append(button);
      ul.append(li);
    }
    nav.append(h, ul);
  }
  return rows;
}
