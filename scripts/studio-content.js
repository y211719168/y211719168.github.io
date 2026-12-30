const fs = require('node:fs')
const path = require('node:path')
const markdown = require('markdown-it')({ html: false, breaks: true, linkify: true })

// Run after Butterfly merges its defaults. Keep posts, statistics and styling in Hexo.
hexo.extend.filter.register('before_generate', () => {
  const site = JSON.parse(fs.readFileSync(path.join(hexo.base_dir, 'studio-site.json'), 'utf8'))
  if (site.version !== 1) throw new Error('不支持的 studio-site.json 版本')
  const theme = hexo.theme.config
  Object.assign(hexo.config, { title: site.title, author: site.author, description: site.signature })
  theme.nav.logo = theme.avatar.img = site.avatar
  theme.aside.card_author.description = site.signature
  Object.assign(theme.aside.card_announcement, { enable: !!site.announcement, content: site.announcement })
  theme.index_img = theme.default_top_img = site.homeCover
  theme.cover.default_cover = site.postCover
  const sub = site.subtitles.split('\n').map(line => line.trim()).filter(Boolean)
  Object.assign(theme.subtitle, { enable: sub.length > 0, source: false, sub })
  const indexes = new Map([['/' + hexo.config.tag_dir, '/#book-tags'], ['/' + hexo.config.category_dir, '/#book-categories']])
  theme.menu = Object.fromEntries(site.menu.map(item => {
    const link = indexes.get(item.link.replace(/\/$/, '')) || item.link
    return [item.name, link + ' || ' + item.icon]
  }))
  theme.social = Object.fromEntries(site.socials.map(item => [item.icon, item.link + ' || ' + item.name]))
  const follow = site.socials.find(item => item.icon.includes('fa-bilibili'))
  const button = theme.aside.card_author.button
  button.enable = Boolean(follow)
  if (follow) button.link = follow.link
  theme.footer.owner.since = site.since
  theme.footer.custom_text = site.footerNote
  theme.studio = {
    credit: site.credit,
    about: markdown.render(site.about),
    friends: [{ class_name: '友情链接', class_desc: site.friendHeading, link_list: site.friends }]
  }
}, 2)
