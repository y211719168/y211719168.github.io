(() => {
  const list = document.getElementById('article-list')
  const bar = document.querySelector('.index-scroll')
  function sync() {
    const max = list.scrollHeight - list.clientHeight
    const y = Math.round(list.scrollTop)
    bar.hidden = max <= 0
    list.style.overscrollBehaviorY = bar.hidden ? "auto" : ""
    if (bar.hidden) return
    bar.max = max
    bar.value = y
    bar.setAttribute('aria-valuetext', Math.round(y * 100 / max) + '%')
    list.classList.toggle('more-above', y > 1)
    list.classList.toggle('more-below', y < max - 1)
  }
  bar.addEventListener('input', () => { list.scrollTop = bar.valueAsNumber })
  list.addEventListener('scroll', sync, {passive:true})
  list.classList.add('has-slider')
  new ResizeObserver(sync).observe(list)
  document.fonts.ready.then(sync)
  window.addEventListener('pageshow',sync)
  sync()

  const spread = document.querySelector('.book .spread')
  const pages = [...spread.children]
  const single = matchMedia('(max-width:800px)')
  const reduced = matchMedia('(prefers-reduced-motion:reduce)')
  const current = () => Math.max(0, pages.findIndex(page => '#' + page.id === location.hash))
  let index = current()
  let motion = []

  function loadFriends() {
    if (index < 2 || (single.matches && index !== 2)) return
    for (const img of spread.querySelectorAll('img[data-src]')) {
      img.onerror = () => img.remove()
      img.src = img.dataset.src
      delete img.dataset.src
    }
  }
  function stop() {
    motion.forEach(effect => effect.cancel())
    motion = []
  }
  function turn(from, to) {
    stop()
    if (reduced.matches || !spread.animate) return
    const reverse = from > to
    const settings = {
      duration: single.matches ? 430 : 740,
      easing:'cubic-bezier(.42,0,.22,1)',
      direction: reverse ? 'reverse' : 'normal'
    }
    // 目录和友链是同一张纸的正反面。按页宽调透视，避免上沿划出窗口。
    const depth = pages[0].offsetWidth * 17
    function leaf(page, start, end) {
      const frames = [start, (start+end)/2, end].map((angle,i) => ({
        visibility:'visible', zIndex:2,
        transform:'perspective(' + depth + 'px) rotateY(' + angle + 'deg)',
        boxShadow: i===1 ? '0 8px 36px #32160744' : '0 1px 4px #32160716',
        filter: i===1 ? 'brightness(.87)' : 'brightness(1)'
      }))
      motion.push(page.animate(frames,settings))
    }
    function underneath(page) {
      motion.push(page.animate([{visibility:'visible'}, {visibility:'visible'}],settings))
    }
    if (single.matches) {
      underneath(pages[Math.max(from,to)])
      leaf(pages[Math.min(from,to)],0,-91)
    } else {
      underneath(pages[0])
      underneath(pages[3])
      leaf(pages[1],0,-180)
      leaf(pages[2],180,0)
    }
  }
  function changePage() {
    const old = index
    index = current()
    loadFriends()
    if (!pages[index].matches(':target')) return
    if (single.matches ? index !== old : (index < 2) !== (old < 2)) turn(old,index)
    pages[index].focus({preventScroll:true})
    sync()
  }
  window.addEventListener('hashchange',changePage)
  single.addEventListener('change',()=>{stop();loadFriends()})
  loadFriends()

  function step(direction) {
    const next = single.matches ? index + direction : direction > 0 ? 2 : 1
    if (!pages[next] || (!single.matches && (next < 2) === (index < 2))) return
    location.hash = pages[next].id
  }
  spread.addEventListener('keydown',event=>{
    if (event.target === bar || event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      step(event.key === 'ArrowLeft' ? -1 : 1)
    }
  })
  let touch
  spread.addEventListener('touchstart',event=>{
    touch = event.touches.length===1 && event.target !== bar ? event.touches[0] : null
  },{passive:true})
  spread.addEventListener('touchend',event=>{
    if (!touch) return
    const dx = event.changedTouches[0].clientX - touch.clientX
    const dy = event.changedTouches[0].clientY - touch.clientY
    touch = null
    if (Math.abs(dx)>60 && Math.abs(dx)>2*Math.abs(dy)) step(dx<0 ? 1 : -1)
  },{passive:true})
})()
