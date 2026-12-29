const fs = require('node:fs')
const path = require('node:path')
const subsetFont = require('subset-font')

// Keep the original faces for uncommon icons. Serve theme glyphs inside the CSS.
async function iconCSS(root) {
  const dir = path.join(root, '@fortawesome/fontawesome-free')
  const metadata = JSON.parse(fs.readFileSync(path.join(dir, 'metadata/icon-families.json')))
  const icons = new Set((
    'adjust angle-down archive arrow-up arrows-alt-h bars bilibili book-open bullhorn calendar-alt chart-line ' +
    'circle-exclamation circle-user cog comments envelope eye github history home link rss spinner square-arrow-up-right tags ' +
    'angle-double-down angle-double-left angle-double-right angle-left angle-right arrow-down paste sign-out-alt ' +
    'down-left-and-up-right-to-center up-right-and-down-left-from-center'
  ).split(' '))
  let css = fs.readFileSync(path.join(dir, 'css/all.min.css'), 'utf8')
  for (const [style, weight] of [['solid', 900], ['brands', 400], ['regular', 400]]) {
    // Butterfly also sets a few icon codepoints directly in its stylesheet.
    const codes = style === 'solid' ? ['f0c4','f1f9','f071','f0a9','f055','f05a','f058','f06a','f056'] : []
    for (const [name, icon] of Object.entries(metadata)) {
      if (![name, ...(icon.aliases?.names || [])].some(n => icons.has(n))) continue
      if (icon.familyStylesByLicense.free.some(s => s.style === style)) codes.push(icon.unicode)
    }
    if (!codes.length) continue
    const font = fs.readFileSync(path.join(dir, 'webfonts/fa-' + style + '-' + weight + '.ttf'))
    const glyphs = String.fromCodePoint(...codes.map(c => parseInt(c, 16)))
    const subset = await subsetFont(font, glyphs, {targetFormat: 'woff2'})
    const family = style === 'brands' ? 'Brands' : 'Free'
    css += '@font-face{font-family:"Font Awesome 6 ' + family + '";font-weight:' + weight +
      ';font-display:swap;unicode-range:' + codes.map(c => 'U+' + c).join(',') +
      ';src:url(data:font/woff2;base64,' + subset.toString('base64') + ') format("woff2")}'
  }
  return css
}

// Only publish the assets used by Butterfly, preserving CSS-relative font paths.
hexo.extend.generator.register('local-assets', async () => {
  const root = path.join(hexo.base_dir, 'node_modules')
  const files = [
    '@egjs/infinitegrid/dist/infinitegrid.min.js',
    '@fancyapps/ui/dist/fancybox/fancybox.umd.js',
    '@fancyapps/ui/dist/fancybox/fancybox.css',
    '@fortawesome/fontawesome-free/css/all.min.css',
    'butterfly-extsrc/dist/canvas-nest.min.js',
    'butterfly-extsrc/sharejs/dist/css/share.min.css',
    'butterfly-extsrc/sharejs/dist/js/social-share.min.js',
    'katex/dist/katex.min.css',
    'katex/dist/contrib/copy-tex.min.js',
    'twikoo/dist/twikoo.min.js',
    'typed.js/dist/typed.umd.js'
  ]
  for (const dir of ['@fortawesome/fontawesome-free/webfonts', 'butterfly-extsrc/sharejs/dist/fonts', 'katex/dist/fonts']) {
    for (const font of fs.readdirSync(path.join(root, dir))) files.push(dir + '/' + font)
  }
  return files.map(file => ({
    path: 'pluginsSrc/' + file,
    data: fs.readFileSync(path.join(root, file))
  })).concat({path: 'pluginsSrc/@fortawesome/fontawesome-free/css/blog.min.css', data: await iconCSS(root)})
})

// The Markdown renderer injects a second, obsolete stylesheet on every page.
hexo.extend.filter.register('after_render:html', html => {
  const old = '<link href="https://cdn.bootcss.com/KaTeX/0.11.1/katex.min.css" rel="stylesheet" />'
  const css = '/pluginsSrc/katex/dist/katex.min.css'
  const needsCSS = html.includes('class="katex"') && !html.includes(css)
  return html.replace(old, needsCSS ? '<link rel="stylesheet" href="' + css + '">' : '')
}, 100)
