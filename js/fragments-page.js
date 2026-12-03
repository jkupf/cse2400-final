// fragments.html: every museum object in data/objects.json, by era, with its full record and a link to the museum.
import { fetchFragments } from './fragments.js';

const status = document.querySelector('.status');
try {
  const { objects, results } = await fetchFragments();
  results.forEach((r, i) => {
    if (r.status === 'rejected') return console.warn(r.reason);
    const f = r.value;
    const li = document.createElement('li');
    li.innerHTML = '<figure><img loading="lazy" alt=""><figcaption><h3></h3><p class="meta"></p><p class="credit"></p><p><a target="_blank" rel="noopener">See it at the museum</a></p></figcaption></figure>';
    Object.assign(li.querySelector('img'), { src: f.image, alt: f.title });
    li.querySelector('h3').textContent = f.title;
    li.querySelector('.meta').textContent = [f.date, f.medium].filter(Boolean).join(' · ');
    li.querySelector('.credit').textContent = f.credit;
    li.querySelector('a').href = f.url;
    document.querySelector(`#${objects[i].era} .objects`).append(li);
  });
  const failed = results.filter(r => r.status === 'rejected').length;
  status.textContent = `${results.length - failed} objects, fetched live from the Met, the Art Institute of Chicago, the Cleveland Museum of Art and the V&A.`
    + (failed ? ` ${failed} couldn't be loaded just now.` : '');
} catch (e) {
  console.error(e);
  status.textContent = "The objects couldn't be loaded just now.";
}
