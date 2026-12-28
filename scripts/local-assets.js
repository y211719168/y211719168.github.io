const fs = require('node:fs')
const path = require('node:path')

// Only publish the assets used by Butterfly, preserving CSS-relative font paths.
hexo.extend.generator.register('local-assets', () => {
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
  }))
})

// The Markdown renderer injects a second, obsolete stylesheet on every page.
hexo.extend.filter.register('after_render:html', html => {
  const old = '<link href="https://cdn.bootcss.com/KaTeX/0.11.1/katex.min.css" rel="stylesheet" />'
  const css = '/pluginsSrc/katex/dist/katex.min.css'
  const needsCSS = html.includes('class="katex"') && !html.includes(css)
  return html.replace(old, needsCSS ? '<link rel="stylesheet" href="' + css + '">' : '')
}, 100)
