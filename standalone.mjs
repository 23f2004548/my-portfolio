// Run after the Vite build to create a portable page without an HTTP server.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
const read = (name) => readFileSync('dist/' + name)
const files = readdirSync('dist/assets')
const mime = {
  woff2: 'font/woff2',
  woff: 'font/woff',
  svg: 'image/svg+xml',
  pdf: 'application/pdf',
  webm: 'video/webm',
  jpg: 'image/jpeg',
}
function data(name) {
  return 'data:' + mime[name.split('.').at(-1)] + ';base64,' + read(name).toString('base64')
}
let html = read('index.html').toString()
const code = files.filter((x) => x.endsWith('.js'))
if (code.length !== 1) throw new Error('Expected one bundled module')
const js = read('assets/' + code[0])
  .toString()
  .replaceAll('./mark.svg', data('mark.svg'))
  .replaceAll('./Satyam-Kumar-Resume.pdf', data('Satyam-Kumar-Resume.pdf'))
  .replaceAll('</script', '<\\/script')
let css = read('assets/' + files.find((x) => x.endsWith('.css'))).toString()
for (const name of files.filter((x) => /\.woff2?$/.test(x)).sort((a, b) => b.length - a.length))
  css = css.replaceAll('./' + name, data('assets/' + name))
css = css.replaceAll('../waves.svg', data('waves.svg'))
html = html
  .replace('./mark.svg', data('mark.svg'))
  .replace(/<link rel="stylesheet"[^>]*>/, () => '<style>' + css + '</style>')
  .replace(/<script type="module"[^>]*><\/script>/, () => '<script type="module">' + js + '</script>')
const films = Object.fromEntries(readdirSync('dist/films').map((file) => [file, data('films/' + file)]))
html = html.replace(
  '</body>',
  () => '<script id="film-data" type="application/json">' + JSON.stringify(films) + '</script></body>',
)
writeFileSync('Satyam-Kumar-Portfolio.html', html)
