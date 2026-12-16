// The museum objects behind each era, fetched live: in each chapter as buttons that open one shared <dialog>, and in
// #fragments, after the map, as cards with their full records.
// No CDN imports here: this runs in the fallback too, even when the 3D libraries fail to load.

const getJSON = url => fetch(url).then(r => { if (!r.ok) throw new Error(`${url}: ${r.status}`); return r.json(); });

const loadId = Date.now().toString(36);

// Each museum: its record URL, and how to read a record into { title, date, medium, image, url, credit }.
const MUSEUMS = {
  met: {
    api: id => `https://collectionapi.metmuseum.org/public/collection/v1/objects/${id}`,
    read: o => ({ title: o.title, date: o.objectDate, medium: o.medium, image: o.primaryImageSmall, url: o.objectURL, credit: 'The Metropolitan Museum of Art, public domain' }),
  },
  aic: {
    api: id => `https://api.artic.edu/api/v1/artworks/${id}?fields=id,title,date_display,medium_display,image_id`,
    read: ({ data: o }) => ({ title: o.title, date: o.date_display, medium: o.medium_display, image: `assets/aic/${o.id}.jpg`, url: `https://www.artic.edu/artworks/${o.id}`, credit: 'Art Institute of Chicago, CC0' }),
    // Cloudflare sometimes refuses browsers with no CORS header (live site too), so fall back to the snapshot
    // data/build/fetch-aic.py writes; images always come from that snapshot, as www.artic.edu sits behind it too.
    fallback: id => getJSON('data/aic.json').then(all => all[id]),
  },
  cma: {
    // Its cache ignores Origin: one request without Origin (curl, a link checker) caches a copy with no CORS header
    // for that exact URL, so each page load asks for a URL of its own.
    api: id => `https://openaccess-api.clevelandart.org/api/artworks/${id}?src=palimpsest-${loadId}`,
    read: ({ data: o }) => ({ title: o.title, date: o.creation_date, medium: o.technique, image: o.images?.web?.url, url: o.url, credit: 'Cleveland Museum of Art, CC0' }),
  },
  vam: {
    api: id => `https://api.vam.ac.uk/v2/museumobject/${id}`,
    read: ({ meta, record: o }) => ({ title: o.titles[0]?.title || o.objectType, date: o.productionDates[0]?.date.text, medium: o.materials.map(m => m.text).join(', '), image: meta.images._iiif_image && meta.images._iiif_image + 'full/400,/0/default.jpg', url: `https://collections.vam.ac.uk/item/${o.systemNumber}/`, credit: '© Victoria and Albert Museum, London, for non-commercial use' }),
  },
};

let dialog, picture; // found on first use

function show(f) {
  dialog ??= document.getElementById('fragment');
  picture ??= dialog.insertAdjacentElement('afterbegin', new Image()); // made here: valid HTML needs an <img> to have a src
  picture.src = f.image;
  picture.alt = f.title;
  dialog.querySelector('h2').textContent = f.title;
  dialog.querySelector('.meta').textContent = [f.date, f.medium].filter(Boolean).join(' · ');
  Object.assign(dialog.querySelector('a'), { href: f.url, target: '_blank', rel: 'noopener' });
  dialog.querySelector('.credit').textContent = f.credit;
  dialog.showModal();
}

// Every object in data/objects.json with its settled record, in the same order.
// allSettled: a museum that fails drops only its own cards.
export async function fetchFragments() {
  const objects = await getJSON('data/objects.json');
  const results = await Promise.allSettled(objects.map(async o => {
    const m = MUSEUMS[o.museum];
    const f = m.read(await getJSON(m.api(o.id)).catch(e => m.fallback ? m.fallback(o.id) : Promise.reject(e)));
    if (!f.image) throw new Error(`${o.museum} ${o.id}: no image`);
    return f;
  }));
  return { objects, results };
}

export async function loadFragments() {
  const status = document.querySelector('#fragments .status');
  let objects, results;
  try {
    ({ objects, results } = await fetchFragments());
  } catch (e) {
    status.textContent = "The objects couldn't be loaded just now.";
    throw e;
  }
  results.forEach((r, i) => {
    if (r.status === 'rejected') return console.warn(r.reason);
    const f = r.value, era = objects[i].era;
    const img = new Image();
    img.src = f.image;
    img.alt = '';
    const label = document.createElement('span');
    label.textContent = f.title;
    const button = document.createElement('button');
    button.type = 'button';
    button.append(img, label);
    button.addEventListener('click', () => show(f));
    const li = document.createElement('li');
    li.append(button);
    document.querySelector(`#${era} .fragments`).append(li);

    const card = document.createElement('li');
    // A wall label under the object; the object itself opens the dialog, as the chapter's list does.
    card.innerHTML = '<figure><button type="button" class="hang"><img loading="lazy" alt=""></button><figcaption><h4></h4><p class="date"></p><p class="medium"></p><p class="credit"></p><a target="_blank" rel="noopener">See it at the museum</a></figcaption></figure>';
    Object.assign(card.querySelector('img'), { src: f.image, alt: f.title });
    card.querySelector('.hang').addEventListener('click', () => show(f));
    card.querySelector('h4').textContent = f.title;
    card.querySelector('.date').textContent = f.date;
    card.querySelector('.medium').textContent = f.medium;
    card.querySelector('.credit').textContent = f.credit;
    card.querySelector('a').href = f.url;
    document.querySelector(`.room[data-era="${era}"] .objects`).append(card);
  });
  const failed = results.filter(r => r.status === 'rejected').length;
  status.textContent = `${results.length - failed} objects, fetched live from the Met, the Art Institute of Chicago, the Cleveland Museum of Art and the V&A.`
    + (failed ? ` ${failed} couldn't be loaded just now.` : '');
}

// The dialog's "All the fragments": close it first, or its backdrop stays over the page it jumps to.
document.querySelector('#fragment .all').addEventListener('click', () => document.getElementById('fragment').close());

// The room index marks the room that holds the middle of the screen.
const here = new IntersectionObserver(entries => entries.forEach(e =>
  document.querySelector(`.rooms a[href="#${e.target.id}"]`).classList.toggle('here', e.isIntersecting)), { rootMargin: '-50% 0px' });
document.querySelectorAll('.room').forEach(r => here.observe(r));
