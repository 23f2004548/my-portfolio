// Run after the Vite build to create a portable page without an HTTP server.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
const read = (name) => readFileSync('dist/' + name)
const files = readdirSync('dist/assets')
const mime = {
  js: 'text/javascript',
  wasm: 'application/wasm',
  woff2: 'font/woff2',
  woff: 'font/woff',
  svg: 'image/svg+xml',
  pdf: 'application/pdf',
  mp4:'video/mp4',
  webm: 'video/webm',
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
}
function data(name) {
  return 'data:' + mime[name.split('.').at(-1)] + ';base64,' + read(name).toString('base64')
}
let html = read('index.html').toString()
const code = files.filter((x) => x.endsWith('.js') && x.startsWith('index-'))
if (code.length !== 1) throw new Error('Expected one bundled module')
let js = read('assets/' + code[0])
  .toString()
  .replaceAll('./mark.svg', data('mark.svg'))
  .replaceAll('./Satyam-Kumar-Resume.pdf', data('Satyam-Kumar-Resume.pdf'))
  .replaceAll('</script', '<\\/script')
for (const file of files.filter(name => name.endsWith('.wasm') || (name.endsWith('.js') && !name.startsWith('index-')))) {
  js = js.replaceAll(file, data('assets/' + file))
}
for (const image of readdirSync('dist/social')) {
  js = js.replaceAll('./social/' + image, data('social/' + image))
}
let css = read('assets/' + files.find((x) => x.endsWith('.css'))).toString()
for (const name of files.filter((x) => /\.woff2?$/.test(x)).sort((a, b) => b.length - a.length))
  css = css.replaceAll('./' + name, data('assets/' + name))
css = css.replaceAll('../waves.svg', data('waves.svg'))
html = html
  .replace('./mark.svg', data('mark.svg'))
  .replace('./social/x-avatar.png', data('social/x-avatar.png'))
  .replace(/<link rel="stylesheet"[^>]*>/, () => '<style>' + css + '</style>')
  .replace(/<script type="module"[^>]*><\/script>/, () => '<script type="module">' + js + '</script>')
const films = Object.fromEntries(readdirSync('dist/films').map((file) => [file, data('films/' + file)]))
const library = Object.fromEntries(
  readdirSync('dist/library').map((file) => [file, data('library/' + file)]),
)
const embedded = { library, film: films, source: JSON.parse(read('sources.json')) }
const blocks = Object.entries(embedded).map(
  ([id, value]) =>
    '<script id="' +
    id +
    '-data" type="application/json">' +
    JSON.stringify(value).replaceAll('<', '\\u003c') +
    '</script>',
)
html = html.replace(/<\/body>\s*<\/html>\s*$/, () => blocks.join('') + '</body></html>')
writeFileSync('Satyam-Kumar-Portfolio.html', html)
