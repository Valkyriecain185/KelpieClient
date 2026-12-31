// Runs after the build and writes every page as its own HTML file, so the site can be read
// without JavaScript.
import { readFileSync, writeFileSync } from 'node:fs';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import { App } from './App';
import { type Page, SITE, notFound, pages } from './routes';

const template = readFileSync('dist/index.html', 'utf8');
const escape = (text: string) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

function write(page: Page, url: string, file: string) {
  const title = escape(page.title);
  const description = escape(page.description);
  const head = [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}">`,
    page === notFound ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${SITE}${url}">`,
    `<meta property="og:title" content="${title}">`,
    `<meta property="og:description" content="${description}">`,
    `<meta property="og:image" content="${SITE}/share.jpg">`,
    '<meta name="twitter:card" content="summary_large_image">',
  ].join('\n');
  const body = renderToString(
    <StaticRouter location={url}>
      <App />
    </StaticRouter>,
  );
  // Functions, as a "$" in the page text would be special in a replacement string
  const html = template.replace('<!--head-->', () => head).replace('<!--app-->', () => body);
  writeFileSync(`dist/${file}`, html);
}

for (const page of pages) {
  write(page, page.path, page.path === '/' ? 'index.html' : `${page.path.slice(1)}.html`);
}
write(notFound, '/404', '404.html');
