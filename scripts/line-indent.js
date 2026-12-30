const articlePattern = /<article\b[^>]*\bid=["']article-container["'][^>]*>[\s\S]*?<\/article>/i
const paragraphPattern = /^<p(?:\s[^>]*)?>$/
const manualIndent = /^(?:(?:&(?:emsp|ensp|nbsp|thinsp|emsp13|emsp14|numsp|puncsp|hairsp);)|[\u00a0\u2000-\u200a\u202f\u205f\u3000])+/i
const voidTags = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr'])
const markClass = 'line-indent-mark'
const paragraphClass = 'line-indent-paragraph'
const mark = '<span class="' + markClass + '" aria-hidden="true"></span>'

function visibleText(html) {
  return html
    .replace(/<annotation\b[^>]*>[\s\S]*?<\/annotation>/gi, '')
    .replace(/<[^>]*>/g, '')
    .replace(/&(?:emsp|ensp|nbsp|thinsp|emsp13|emsp14|numsp|puncsp|hairsp);/gi, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .trim().length > 0
}

function stripManualIndent(html) {
  const leading = /^[\r\n\t ]*/.exec(html)[0]
  return leading + html.slice(leading.length).replace(manualIndent, '')
}

function markLine(html) {
  const clean = stripManualIndent(html)
  if (!visibleText(clean)) return clean
  const leading = /^[\r\n\t ]*/.exec(clean)[0]
  return leading + mark + clean.slice(leading.length)
}

// Markdown's breaks:true turns every source newline into a <br> inside one
// paragraph. Mark each text line at the final HTML stage so the reading CSS
// can indent it without touching the Markdown source, wrapped lines, or
// paragraphs nested in quotes and lists.
function markParagraph(inner) {
  if (inner.includes('class="' + markClass + '"')) return inner
  const parts = inner.split(/(<br\s*\/?>)/i)
  let out = markLine(parts[0])
  for (let i = 1; i < parts.length; i += 2) out += parts[i] + markLine(parts[i + 1] || '')
  return out
}

function addParagraphClass(tag) {
  if (/\bclass=["'][^"']*\bline-indent-paragraph\b/i.test(tag)) return tag
  if (/\bclass=(["'])([^"']*)\1/i.test(tag)) {
    return tag.replace(/\bclass=(["'])([^"']*)\1/i, 'class=$1$2 ' + paragraphClass + '$1')
  }
  return tag.replace(/^<p\b/, '<p class="' + paragraphClass + '"')
}

function markContent(content) {
  let out = ''
  let i = 0
  let depth = 0
  while (i < content.length) {
    const lt = content.indexOf('<', i)
    if (lt < 0) {
      out += content.slice(i)
      break
    }
    out += content.slice(i, lt)
    if (content.startsWith('<!--', lt)) {
      const end = content.indexOf('-->', lt + 4)
      if (end < 0) {
        out += content.slice(lt)
        break
      }
      out += content.slice(lt, end + 3)
      i = end + 3
      continue
    }
    const gt = content.indexOf('>', lt + 1)
    if (gt < 0) {
      out += content.slice(lt)
      break
    }
    const tag = content.slice(lt, gt + 1)
    if (depth === 0 && paragraphPattern.test(tag)) {
      const close = content.indexOf('</p>', gt + 1)
      if (close < 0) {
        out += content.slice(lt)
        break
      }
      out += addParagraphClass(tag) + markParagraph(content.slice(gt + 1, close)) + '</p>'
      i = close + 4
      continue
    }
    const closeMatch = /^<\/([a-z][\w:-]*)\s*>/i.exec(tag)
    const openMatch = /^<([a-z][\w:-]*)(?:\s|\/?>)/i.exec(tag)
    if (closeMatch) depth = Math.max(0, depth - 1)
    else if (openMatch && !voidTags.has(openMatch[1].toLowerCase()) && !tag.endsWith('/>')) depth++
    out += tag
    i = gt + 1
  }
  return out
}

function markArticle(html) {
  return html.replace(articlePattern, article => {
    const open = /^<article\b[^>]*>/i.exec(article)[0]
    return open + markContent(article.slice(open.length, -'</article>'.length)) + '</article>'
  })
}

if (typeof hexo !== 'undefined') {
  hexo.extend.filter.register('after_render:html', markArticle, 20)
}

module.exports = {markArticle, markContent, markParagraph, markLine, visibleText, stripManualIndent}
