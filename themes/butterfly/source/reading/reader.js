(() => {
  const $ = selector => document.querySelector(selector)
  const sheet = $('.folio')
  const post = $('#post')
  const title = $('#post-info .post-title')
  const article = $('#article-container')
  const headings = [...article.querySelectorAll('h2')]
  const sections = [article,...headings]
  // 文章有小标题时目录只列小标题；没有小标题才显示自动补充的「开篇」。
  const entries = headings.length ? headings : [article]
  const offset = headings.length ? 1 : 0
  // 从文章真实标题生成两份目录，保留 Hexo 的中文锚点。
  for (const nav of document.querySelectorAll('.chapter-list')) {
    entries.forEach((section,i)=>{
      const link=document.createElement('a')
      const n=document.createElement('small')
      n.textContent=String(i+1).padStart(2,'0')
      const index=i+offset
      if (index && !section.id) section.id='chapter-'+index
      link.href=index?'#'+encodeURIComponent(section.id):'#post-info'
      link.dataset.chapter=index
      link.append(n,index?section.textContent.trim():'开篇')
      nav.append(link)
    })
  }
  const links = [...document.querySelectorAll('.chapter-list a')]
  const parts = [...article.children]
  const slider = $('.track')
  const panel = $('#preferences')
  const chapters = $('#chapters')
  const marker = 'ye1f-book:' + location.pathname
  const prefKey = 'ye1f-collection:preferences'
  const read = key => {
    try { return JSON.parse(localStorage.getItem(key)) } catch { return null }
  }
  function store(key, data) {
    try {
      if (data) localStorage.setItem(key, JSON.stringify(data))
      else localStorage.removeItem(key)
    } catch { /* 浏览器关闭本地存储时，仍可在当前页阅读。 */ }
  }
  const saved = read(marker)
  let prefs = read(prefKey) || {}
  const top = el => el.getBoundingClientRect().top-post.getBoundingClientRect().top-post.clientTop
  const end = () => top(article)+article.getBoundingClientRect().height
  // 标题在横幅上，进度和续读只参照书页内部的正文。
  const line = () => Math.min(84,post.clientHeight*.2)
  const limit = () => Math.max(1,Math.min(end()+post.scrollTop-line(),post.scrollHeight-post.clientHeight))
  const ratio = () => Math.min(1,post.scrollTop/limit())
  const go = y => post.scrollBy({top:y-line(),behavior:'instant'})
  const align = () => sheet.scrollIntoView({block:'start',behavior:'instant'})
  const quietTools = [$('#rightside'),$('.phone-tools')]
  let previous = -1, frame, idle, timer
  function update() {
    frame = 0
    const fraction = ratio()
    const percent = fraction===1 ? 100 : Math.min(99,Math.round(fraction*100))
    slider.value = percent
    slider.style.setProperty('--read',percent+'%')
    slider.setAttribute('aria-valuetext',percent+'%')
    $('.value').textContent = percent+'%'
    let active = 0
    sections.forEach((el,i)=>{if (top(el)<=line()+2) active=i})
    if (active!==previous) {
      for (const link of links) {
        if (Number(link.dataset.chapter)===active) link.setAttribute('aria-current','location')
        else link.removeAttribute('aria-current')
      }
      previous = active
    }
  }
  function schedule() {
    if (!frame) frame=requestAnimationFrame(update)
  }
  function revealTools() {
    quietTools.forEach(el=>el.classList.remove('quiet'))
    clearTimeout(idle)
    idle=setTimeout(()=>{
      if (top(article)<post.clientHeight && end()>line()) quietTools.forEach(el=>el.classList.add('quiet'))
    },2200)
  }
  // 记录段落与段内位置。调字号后沿用同一段，不依赖整页滚动高度。
  function bookmark() {
    if (ratio()<=0 || ratio()>=1) return null
    let i=0
    while(parts[i+1] && top(parts[i+1])<=line()) i++
    const y=top(parts[i])
    const bottom=parts[i+1]?top(parts[i+1]):end()
    return {i,f:(line()-y)/Math.max(1,bottom-y)}
  }
  function restore(point) {
    if (!point || !parts[point.i]) return
    const next=parts[point.i+1]
    const y=top(parts[point.i])
    go(y+point.f*((next?top(next):end())-y))
    update()
  }
  function save() {
    clearTimeout(timer)
    if (!document.body.classList.contains('read-mode')) store(marker,bookmark())
  }
  function onScroll() {
    schedule()
    revealTools()
    clearTimeout(timer)
    timer=setTimeout(save,250)
  }
  function setStyle() {
    const display = {
      size:prefs.size || (innerWidth<=650?17:innerWidth>=1600?19:18),
      leading:prefs.leading || 20
    }
    sheet.dataset.stock = prefs.stock || 'default'
    sheet.style.setProperty('--size',display.size+'px')
    sheet.style.setProperty('--leading',display.leading/10)
    $('#size').textContent=display.size+' px'
    $('#leading').textContent=(display.leading/10).toFixed(1)
    panel.querySelectorAll('[data-stock]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.stock===sheet.dataset.stock))
    for (const b of panel.querySelectorAll('[data-key]')) {
      const {key,step}=b.dataset
      const next=display[key]+Number(step)
      b.disabled=next<(key==='size'?15:16)||next>24
      b.value=next
    }
  }
  panel.addEventListener('click',e=>{
    const btn=e.target.closest('button')
    if (!btn) return
    const point=bookmark()
    if (btn.dataset.key) prefs[btn.dataset.key]=Number(btn.value)
    else if (btn.dataset.stock) prefs.stock=btn.dataset.stock
    else if (btn.id==='reset-prefs') prefs={}
    else return
    store(prefKey,prefs)
    setStyle()
    restore(point)
    schedule()
  })
  for (const btn of document.querySelectorAll('.open-settings')) btn.onclick=()=>panel.showModal()
  $('#open-chapters').onclick=()=>chapters.showModal()
  for (const dialog of [panel,chapters]) {
    dialog.addEventListener('click',e=>{
      if (e.target.closest('.close')||e.target===dialog) dialog.close()
    })
  }
  for (const link of links) link.onclick=e=>{
    e.preventDefault()
    if (chapters.open) chapters.close()
    align()
    const index=Number(link.dataset.chapter)
    if (!index) post.scrollTop=0
    else go(top(sections[index]))
    update()
  }
  slider.addEventListener('input',()=>{
    if(document.body.classList.contains('cover-open')) align()
    const val=Number(slider.value)
    post.scrollTop=val===100?Math.ceil(limit()):limit()*val/100
    update()
  })
  history.scrollRestoration='manual'
  $('.reading-progress').hidden=false
  setStyle()
  update()
  post.addEventListener('scroll',onScroll,{passive:true})
  for (const control of [$('#go-up'),$('#to_comment')]) {
    if (!control) continue
    control.onclick=e=>{
      e.preventDefault()
      e.stopPropagation()
      align()
      post.scrollTop=control.id==='go-up'?0:post.scrollTop+top($('#post-comment'))
    }
  }
  const viewer=$('#full-cover')
  if (viewer) {
    $('.show-cover').onclick=()=>viewer.showModal()
    viewer.onclick=()=>viewer.close()
  }
  const cover=$('#page-header')
  const syncCover=()=>{
    document.body.classList.toggle('at-cover-top',scrollY<=0)
    document.body.classList.toggle('cover-open',cover.getBoundingClientRect().bottom>1)
  }
  addEventListener('scroll',syncCover,{passive:true})
  addEventListener('resize',syncCover)
  addEventListener('load',()=>{
    if (!saved && !location.hash) return
    align()
    post.focus({preventScroll:true})
  },{once:true})
  // 纯阅读模式会隐藏文末评论。切换时若已触及滚动下限，仍记住原书页位置。
  let originalTop,modeStart
  document.addEventListener('click',e=>{
    if (!e.target.closest('#readmode,.exit-readmode')) return
    const entering=!!e.target.closest('#readmode')
    const unchanged=!entering && modeStart===post.scrollTop
    if (entering) originalTop=post.scrollTop
    const point=bookmark()
    requestAnimationFrame(()=>{
      align()
      if (unchanged) post.scrollTop=originalTop
      else restore(point)
      if (entering) modeStart=post.scrollTop
      update()
    })
  },true)
  addEventListener('resize',()=>{setStyle();schedule()})
  addEventListener('pageshow',schedule)
  addEventListener('pagehide',save)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)save()})
  document.addEventListener('pointerdown',revealTools,{passive:true})
  const observer=new ResizeObserver(schedule)
  observer.observe(article)
  observer.observe(title)
  if (saved && !location.hash) {
    restore(saved)
    const message=$('#resume')
    message.hidden=false
    $('#resume span').textContent='已续读至 '+slider.value+'%'
    $('#resume button').onclick=()=>{
      message.hidden=true
      post.scrollTop=0
      store(marker,null)
    }
    setTimeout(()=>{message.hidden=true},4200)
  }
  revealTools()
})()
