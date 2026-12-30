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
  const pageFor = hash => pages.findIndex(page => page.contains(document.getElementById(hash.slice(1))))
  const current = () => Math.max(0, pageFor(location.hash))
  let index = current()
  let drag, fold, frame

  function loadFriends(target) {
    if (target < 2 || (single.matches && target !== 2)) return
    for (const img of spread.querySelectorAll('img[data-src]')) {
      img.onerror = () => img.remove()
      img.src = img.dataset.src
      delete img.dataset.src
    }
  }

  // 翻动只使用现有书页。先固定底页，再按同一条折痕裁切正反面。
  function begin(target) {
    loadFriends(target)
    const dir = target > index ? 1 : -1
    const front = single.matches ? pages[index] : pages[dir > 0 ? 1 : 2]
    const back = single.matches ? null : pages[dir > 0 ? 2 : 1]
    const {width, height} = front.getBoundingClientRect()
    fold = {front, back, target, dir, width, height, p:0}
    spread.classList.add('is-turning')
    pages[target].style.visibility = 'visible'
    if (back) {
      pages[3].style.visibility = 'visible'
      pages[0].style.visibility = 'visible'
      back.style.visibility = 'visible'
      back.style.zIndex = '2'
      back.style.transformOrigin = dir > 0 ? 'right top' : 'left top'
      back.classList.add('moving-leaf')
    }
    front.style.zIndex = '1'
  }

  function draw(p) {
    const {front,back,dir,width:w,height:h} = fold
    fold.p = p
    if (!back) {
      // 单页只移动折边，纸面文字保持原比例。靠近书壳时逐渐收起纸背。
      const distance = p*w
      front.style.clipPath = dir > 0 ? 'inset(0 ' + distance + 'px 0 0)' : 'inset(0 0 0 ' + distance + 'px)'
      spread.style.setProperty('--edge-x', (dir > 0 ? w-distance : distance) + 'px')
      spread.style.setProperty('--roll', dir*Math.min(1,distance/64,(w-distance)/96))
      return
    }
    // 折线在页底和页顶的交点。纸背绕折线镜像，翻回时左右对称。
    const bottom = w * (1-p)
    const slope = Math.min(.2, .025*h/Math.max(1,w*p)) * Math.cos(p*Math.PI/2)
    const top = bottom + slope*h
    const x = n => (dir > 0 ? n : w-n) + 'px'
    const polygon = (a,b) => 'polygon(' + x(0) + ' 0,' + x(a) + ' 0,' + x(b) + ' 100%,' + x(0) + ' 100%)'
    front.style.clipPath = polygon(top,bottom)
    back.style.clipPath = polygon(w-top,w-bottom)
    const angle = Math.atan(slope)
    const offset = 2*top / (1+slope*slope)
    back.style.transform = 'translate(' + dir*offset + 'px,' + slope*offset + 'px) rotate(' + dir*2*angle + 'rad)'
    back.style.setProperty('--crease-angle',dir*(Math.PI/2-angle) + 'rad')
    back.style.setProperty('--crease',w*p*Math.cos(angle) + 'px')
    back.style.setProperty('--curl',Math.min(1, (1-p)*6))
  }

  function clear() {
    cancelAnimationFrame(frame)
    drag = null
    if (!fold) return
    for (const page of pages) {
      page.classList.remove('moving-leaf')
      for (const property of ['visibility','z-index','transform','transform-origin','clip-path','--crease-angle','--crease','--curl']) {
        page.style.removeProperty(property)
      }
    }
    spread.style.removeProperty('--edge-x')
    spread.style.removeProperty('--roll')
    spread.classList.remove('is-turning')
    fold = null
  }

  // 最后一帧同时切换锚点、移除临时样式，避免旧页在新页上闪回。
  function settle(commit, automatic=false, hash) {
    const {p, target} = fold
    const end = commit ? 1 : 0
    const duration = (single.matches ? (automatic ? 360 : 280) : 680) * Math.abs(end-p)
    const start = performance.now()
    function tick(now) {
      const t = duration ? Math.min(1,Math.max(0,(now-start)/duration)) : 1
      if (t < 1) {
        const ease = automatic ? t*t*(3-2*t) : 1-(1-t)**3
        draw(p+(end-p)*ease)
        frame = requestAnimationFrame(tick)
      } else {
        clear()
        if (commit) location.hash = hash || pages[target].id
      }
    }
    tick(start)
  }

  function targetFor(dir) {
    if (single.matches) return index + dir
    if (dir > 0 && index < 2) return 2
    if (dir < 0 && index >= 2) return 1
    return -1
  }
  function turn(target, hash) {
    if (!pages[target] || fold || target === index) return
    if (reduced.matches) {
      location.hash = hash || pages[target].id
      return
    }
    begin(target)
    settle(true,true,hash)
  }
  function changePage() {
    clear()
    index = current()
    loadFriends(index)
    const heading = spread.querySelector('.book-topics :target')
    if (heading) {
      pages[index].scrollIntoView({block:'center',behavior:'instant'})
      heading.scrollIntoView({block:'nearest',behavior:'instant'})
      heading.focus({preventScroll:true})
    } else if (pages[index].matches(':target')) pages[index].focus({preventScroll:true})
    sync()
  }
  window.addEventListener('hashchange',changePage)
  window.addEventListener('resize',()=>{clear();loadFriends(index)})
  window.addEventListener('blur',clear)
  reduced.addEventListener('change',clear)
  if (spread.querySelector('.book-topics :target')) window.addEventListener('load',changePage,{once:true})
  loadFriends(index)

  spread.addEventListener('click',event=>{
    const link = event.target.closest('.turn,.site-shortcut,.site-data a[href^="#book-"],.topic-links a')
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    if (link.closest('.topic-links')) {
      const expand = link.getAttribute('aria-expanded') !== 'true'
      for (const item of spread.querySelectorAll('.topic-links a')) {
        const active = expand && item === link
        item.setAttribute('aria-expanded',String(active))
        document.getElementById(item.getAttribute('aria-controls')).hidden = !active
      }
      if (expand) link.closest('.book-topics').scrollIntoView({block:'nearest'})
      return
    }
    turn(pageFor(link.hash),link.hash)
  })
  spread.addEventListener('keydown',event=>{
    if (event.key==='Escape') return clear()
    if (event.target===bar || event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key==='ArrowLeft' || event.key==='ArrowRight') {
      event.preventDefault()
      turn(targetFor(event.key==='ArrowLeft' ? -1 : 1))
    }
  })

  // 只在横向移动后捕获指针。目录滚动、链接点击和进度滑块仍由浏览器处理。
  spread.addEventListener('pointerdown',event=>{
    if (fold || !event.isPrimary || event.button!==0 || event.target.closest('input,summary,button')) return
    const page = event.target.closest('section[id]')
    if (!page || (event.pointerType==='mouse' && event.target.closest('a:not(.turn)'))) return
    if (event.pointerType==='mouse' && !single.matches && !page.matches('#recent-posts,#book-friends')) return
    if (event.pointerType==='mouse') event.preventDefault()
    drag = {id:event.pointerId,x:event.clientX,y:event.clientY,start:event.timeStamp,
      distance:0,last:event.timeStamp,velocity:0}
  })
  spread.addEventListener('pointermove',event=>{
    if (!drag || drag.id!==event.pointerId) return
    const dx = drag.x-event.clientX
    const dy = drag.y-event.clientY
    if (!drag.dir) {
      if (Math.abs(dy)>8 && Math.abs(dy)>Math.abs(dx)) { drag=null; return }
      if (Math.abs(dx)<7 || Math.abs(dx)<Math.abs(dy)*1.4) return
      drag.dir = Math.sign(dx)
      drag.target = targetFor(drag.dir)
      if (!pages[drag.target]) { drag=null; return }
      spread.setPointerCapture(event.pointerId)
      if (!reduced.matches) begin(drag.target)
    }
    const distance = Math.max(0,drag.dir*dx)
    const elapsed = event.timeStamp-drag.last
    if (single.matches && elapsed > 0) {
      const weight = Math.min(1,elapsed/50)
      drag.velocity += weight*((distance-drag.distance)/elapsed-drag.velocity)
      drag.last = event.timeStamp
    }
    drag.distance = distance
    if (fold) draw(Math.min(1,drag.distance/(fold.width*(fold.back ? 2 : 1))))
  })
  spread.addEventListener('pointerup',event=>{
    if (!drag || event.pointerId!==drag.id) return
    const {dir,target,distance,start,velocity,last} = drag
    drag = null
    if (!dir) return
    const width = fold ? fold.width : pages[index].offsetWidth
    // 松手前停顿时只看距离，快速往回收则取消翻页。
    const speed = event.timeStamp-last < 90 ? velocity : 0
    const commit = single.matches
      ? speed > -.45 && (distance > width*.3 || (distance > 32 && speed > .45))
      : distance > width*.3 || (distance>60 && event.timeStamp-start<300)
    if (fold) settle(commit)
    else if (commit) turn(target)
  })
  function cancel(event) {
    if (drag && drag.id===event.pointerId) clear()
  }
  spread.addEventListener('pointercancel',cancel)
  spread.addEventListener('lostpointercapture',event=>{
    if (event.target===spread) cancel(event)
  })
})()
