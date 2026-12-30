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
})()
