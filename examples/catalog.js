import { uniqueBy, chunk, capitalize, slugify, clamp, debounce } from '../src/index.js';

const rows = [
  { id: 1, title: 'learn JS' },
  { id: 2, title: 'தமிழ்' },
  { id: 1, title: 'duplicate' },
  { id: 3, title: 'arrays' }
];
const pages = chunk(uniqueBy(rows, row => row.id), 2);
const render = debounce(page => {
  if (!pages.length) return;
  for (const {id, title} of pages[clamp(page, 1, pages.length) - 1]) {
    const slug = slugify(title, { unicode: true }) || 'item';
    console.log(capitalize(title), '/' + id + '-' + slug);
  }
});
render(2);
render(1);
render.flush();
