// 在原来的文档地址上增强阅读体验。指南和版本记录始终读取发布文件。
let D, W, getPlanPrices
const originalPage = document.body.dataset.reader
const bookFiles = {
  guide: 'docs.html',
  plugin: 'plugin-development.html',
  versions: 'releases.html',
  journal: 'releases.html',
}
const bookUrl = (path) => {
  const book = path.split('/')[0],
    file = bookFiles[book]
  return file + (path === book && book !== 'journal' ? '' : '#/' + path)
}
function currentBook() {
  const hash = location.hash.slice(1)
  if (hash.startsWith('/')) return hash.slice(1)
  if (originalPage === 'guide' && hash) {
    for (const chapter of D.guide) {
      if (chapter.id === hash) return 'guide/' + hash
      if (chapter.chunks.some(([id]) => id === hash)) return 'guide/' + chapter.id + '/' + hash
    }
  }
  if (originalPage === 'versions' && /^v?\d+\.\d+\.\d+$/.test(hash))
    return 'versions/' + hash.replace(/^v/, '')
  return originalPage
}
function guideFrom(source) {
  const tidy = (t) =>
    t
      .replace(/[，,、。｡．]+|[.](?=\s|$)/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
  return [...source.querySelectorAll('section.doc-section')].map((section) => {
    const copy = section.cloneNode(true),
      id = copy.id,
      h = copy.querySelector('h2')
    const title = tidy(h.textContent.replace(/^\d+\.\s*/, ''))
    h.remove()
    copy.querySelector('.section-index')?.remove()
    const chunks = [...copy.querySelectorAll('h3,h4')].map((el, n) => {
      el.id = el.id || id + '-' + n
      el.textContent = tidy(el.textContent)
      return [el.id, el.textContent, el.tagName]
    })
    copy.querySelectorAll('img').forEach((el, i) => {
      const key = 'doc-' + id + '-' + i
      D[key] = el.getAttribute('src')
      el.dataset.img = key
    })
    for (const a of copy.querySelectorAll('a[href^="http"]')) {
      a.target = '_blank'
      a.rel = 'noopener noreferrer'
    }
    return { id, title, chunks, html: copy.innerHTML, typ: 'guide' }
  })
}
async function readText(name) {
  const response = await fetch(name, { cache: 'no-cache' })
  if (!response.ok) throw new Error(name + ' ' + response.status)
  return response.text()
}
function parsePage(html) {
  const template = document.createElement('template')
  template.innerHTML = html.split(/<body\b[^>]*>/i)[1].split(/<\/body>/i)[0]
  return template.content
}
let libraryLoad
function loadLibrary() {
  return (libraryLoad ??= Promise.all([
    originalPage === 'guide' ? document : readText('docs.html').then(parsePage),
    readText('releases.json').then(JSON.parse),
    import('./plugin.js'),
  ])
    .then(([source, history, plugin]) => {
      D.guide = guideFrom(source)
      D.plugin = plugin.default
      D.current = history.current
      D.changes = history.releases.map(
        ({ version, date, displayVersion, summary, summaryI18n, links, categories }) => ({
          version,
          date,
          displayVersion,
          summary,
          summaryI18n,
          url: links?.githubRelease,
          links,
          groups: Object.entries(categories)
            .map(([kind, items]) => [kind, items.filter((x) => x.text)])
            .filter((g) => g[1].length),
        }),
      )
    })
    .catch((err) => {
      libraryLoad = null
      throw err
    }))
}
async function start() {
  // 复用页面的 modulepreload。模块加载失败也会被浏览器记住，重试需使用新地址。
  const dataUrl = './data.js?v=7dc791c888c6'
  const data = await import(dataUrl).catch(() => import(dataUrl + '&retry=1'))
  ;({ D, W, getPlanPrices } = data)
  if (!originalPage) {
    mount()
    return
  }
  const [shell] = await Promise.all([readText('index.html').then(parsePage), loadLibrary()])
  const style = document.createElement('link')
  style.rel = 'stylesheet'
  style.href = 'assets/site/main.css?v=5569fe63d4f7'
  style.media = 'print'
  await new Promise((resolve, reject) => {
    style.onload = resolve
    style.onerror = reject
    document.head.append(style)
  })
  shell.querySelectorAll('script,noscript').forEach((node) => node.remove())
  const oldStyles = document.querySelectorAll(
    'head style, head link[rel=stylesheet]:not([media=print])',
  )
  const oldBody = document.body
  const body = document.createElement('body')
  body.append(shell)
  body.querySelector('#homepage').hidden = true
  document.documentElement.dataset.theme = 'light'
  oldBody.replaceWith(body)
  style.media = 'all'
  oldStyles.forEach((el) => (el.disabled = true))
  try {
    mount()
  } catch (error) {
    style.remove()
    oldStyles.forEach((el) => (el.disabled = false))
    body.replaceWith(oldBody)
    throw error
  }
}
start()
  .catch((error) => {
    console.error(error)
    document.dispatchEvent(new Event('orcabox-fallback'))
  })
  .finally(() => document.documentElement.removeAttribute('data-opening'))
function mount() {
  D.current ??= document.querySelector('#download strong').textContent.replace('OrcaBox ', '')
  function setting(key, value) {
    try {
      if (value !== undefined) localStorage.setItem('orcabox-' + key, value)
      return localStorage.getItem('orcabox-' + key)
    } catch {
      return null
    }
  }

  const $ = (s) => document.querySelector(s),
    $$ = (s) => [...document.querySelectorAll(s)],
    id = (k) => document.getElementById(k)
  const L = ['zh', 'en', 'ja', 'ko', 'ru', 'es', 'fr', 'de'],
    languages = [
      '简体中文',
      'English',
      '日本語',
      '한국어',
      'Русский',
      'Español',
      'Français',
      'Deutsch',
    ]
  const requested = new URLSearchParams(location.search).get('lang')
  let lang = Math.max(0, L.indexOf(requested || setting('lang')))
  if (L.includes(requested)) setting('lang', requested)
  const T = (k) => W[k]?.[lang] ?? k,
    ic = (n) => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`,
    btn = (action, i, text, extra = '') =>
      `<button class="icon ${extra}" data-act="${action}" aria-label="${T(text)}" title="${T(text)}">${ic(i)}</button>`
  const mobile = () => innerWidth <= 760,
    reduce = matchMedia('(prefers-reduced-motion:reduce)'),
    clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n)),
    ease = (n) => n * n * (3 - 2 * n)
  const kinds = ['all', 'image', 'video', 'audio', 'fav'],
    symbols = ['Images', 'Image', 'Film', 'AudioLines', 'Heart']
  const source = [
    [20, 'Tide', 197, 'sea nature', '大海 海滩 浪 海水 蓝色 浪花 近景 ocean wave blue coast'],
    [14, 'Rouge', 354, 'people', '红色 女孩 墨镜 时尚 模特 red girl fashion'],
    [
      'v1',
      'Sol',
      21,
      'sun sea art',
      '太阳 暖色 橙色 晚霞 黄昏 落日 海浪 动效 sunset orange motion',
    ],
    [19, 'Rolling Hills', 86, 'nature', '山 绿色 草地 green hill spring'],
    [10, 'Open Road', 16, 'nature', '公路 红色 峡谷 沙漠 desert red travel'],
    [30, 'Drift', 170, 'nature sea', '夏天 水 湖 船 绿 旅行 summer water boat'],
    ['a0', 'Ocean Spray', 218, 'sea nature', '海浪 水声 白噪音 音效 sea ocean wave sound'],
    [12, 'Iridescence', 237, 'art', '设计 三维 蓝色 渐变 光 紫色 3d blue'],
    [9, 'Alpenglow', 333, 'sun nature', '雪山 粉色 日照金山 晚霞 山 pink alps'],
    [23, 'Air', 26, 'product', '鞋 白色 橙色 sneaker shoe orange'],
    [3, 'After Hours', 266, 'city', '夜景 霓虹 街道 蓝 紫 夜晚 night neon'],
    ['v0', 'Flux', 226, 'art', '动态 蓝色 丝绸 动效 fluid motion blue'],
    [
      5,
      'Last Light',
      38,
      'sea sun nature',
      '夕阳 海滩 沙滩 大海 蓝色 日出 落日 beach coast sunrise',
    ],
    [32, 'Avenue', 351, 'people city', '红色 街拍 女生 时尚 模特 fashion portrait'],
    [1, 'Summit', 207, 'nature', '山脉 天空 风光 道路 云 蓝色 blue'],
    [27, 'Chrome', 310, 'art', '紫色 紫 红 粉 金属 3d'],
    [35, 'One Leaf', 93, 'product nature', '绿色 叶子 植物 green leaves'],
    [11, 'Sundown', 24, 'sun nature', '落日 太阳 黄昏 夕阳 暖色 金色 orange'],
    ['a1', 'Rainy Window', 155, 'nature', '雨声 白噪音 城市 音效 rain sound'],
    [17, 'Neon Signs', 194, 'city', '夜晚 霓虹街道 蓝 灯光 夜景 night neon'],
    [18, 'Fuji', 215, 'nature', '富士山 蓝色 樱花 风景 japan sakura'],
    [6, 'Museum', 204, 'city', '建筑 白色 都市 design white'],
    [7, 'Still Lake', 164, 'nature', '湖泊 木屋 山水 森林 旅行 lake'],
    [21, 'Milky Way', 243, 'nature', '星空 山 夜晚 夜景 蓝 紫 星星 sky stars'],
    [26, 'Ink', 4, 'art', '红 蓝色 颜料 色彩 烟雾 red smoke'],
    [4, 'Kyoto', 28, 'city sun', '建筑 日本 街道 黄昏 落日 japan street'],
    [13, 'Bottle', 132, 'product', '瓶子 产品 绿色 green'],
    [22, 'Horizon', 202, 'sea city', '蓝色 海景 建筑 天空 blue architecture'],
    [28, 'Violet', 254, 'art', '紫色 蓝色 设计 抽象 blue'],
    [31, 'Haze', 34, 'sun nature', '晨光 日出 山峦 日落 远山 warm'],
  ]
  const assets = [...[1, 0, 9, 5, 3, 6, 2, 7, 4, 8].map((i) => source[i]), ...source.slice(10)].map(
    ([key, title, h, tags, terms], i) => {
      const type = String(key)[0] === 'a' ? 'audio' : String(key)[0] === 'v' ? 'video' : 'image'
      return {
        i,
        key,
        title,
        h,
        type,
        tags: tags.split(' '),
        terms,
        name: title + '.' + { image: 'jpg', video: 'mp4', audio: 'wav' }[type],
        sec: type === 'audio' ? 6 : type === 'video' ? 4.8 : 3,
      }
    },
  )
  const gallery = id('grid'),
    wall = id('wall'),
    stage = id('stage'),
    station = id('station'),
    dialog = id('viewer'),
    editor = id('editor'),
    belt = id('belt')
  let filter = 'all',
    term = '',
    hue = null,
    visible = assets.slice(),
    focus = 0,
    anchor = 0,
    chosen = new Set([0]),
    likes = new Set([3, 5, 8]),
    cuts = [],
    size = 0,
    feature = 'folders',
    progress = 0,
    dirty = true
  let toastTimer,
    slideTimer,
    ghost = null,
    drag = null,
    player = null,
    audioCtx,
    hoverRAF,
    openMenu = '',
    raf = 0
  const themes = ['light', 'dark', 'graphite', 'forest', 'sunset', 'pink']
  if (themes.includes(setting('theme'))) document.documentElement.dataset.theme = setting('theme')
  const waveforms = {}
  function wave(a) {
    if (!waveforms[a.i]) {
      const rain = a.key === 'a1'
      let bars = ''
      for (let j = 0; j < 78; j++) {
        const height =
          4 +
          Math.abs(
            Math.sin(j * 0.18 + rain) * 0.59 + Math.sin(j * 0.52) * 0.21 + Math.cos(j * 0.048),
          ) *
            (10 + 12 * (Math.sin(2.37 * j) + 1))
        bars += `<rect x="${j * 4}" y="${50 - height / 2}" width="2.45" height="${height}" rx="1.2"/>`
      }
      waveforms[a.i] =
        `<div class="wave" style="--wave:${rain ? '#b9e4cf' : '#b4d6ff'};--waves:${rain ? '#11684e' : '#155bb6'}"><svg class="bars" viewBox="0 0 312 100" preserveAspectRatio="none">${bars}</svg></div>`
    }
    return waveforms[a.i]
  }
  function pic(a) {
    return a.type === 'audio'
      ? wave(a)
      : `<img loading="lazy" alt="" src="${D[a.key]}" draggable="false">`
  }
  function badge(a) {
    return a.type === 'image'
      ? ''
      : `<span class="badge">${ic(a.type === 'audio' ? 'AudioLines' : 'Play')}${stamp(a.sec)}</span>`
  }
  function stamp(s) {
    return '0:' + String(Math.floor(s)).padStart(2, '0')
  }
  function toast(k) {
    id('toast').textContent = T(k)
    id('toast').classList.add('show')
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => id('toast').classList.remove('show'), 1900)
  }
  function makeVideo(a, loop = true) {
    const v = document.createElement('video')
    v.preload = 'none'
    v.muted = true
    v.playsInline = true
    v.loop = loop
    v.poster = D[a.key]
    v.src = D['movie' + a.key[1]]
    return v
  }
  function hoverMovie(el, a) {
    if (a.type !== 'video') return
    el.onpointerenter = () => {
      if (el.querySelector('video') || reduce.matches) return
      const v = makeVideo(a)
      el.append(v)
      v.play().catch(() => {})
    }
    el.onpointerleave = () => el.querySelector('video')?.remove()
  }
  function menu(kind) {
    if (openMenu === kind) kind = ''
    openMenu = kind
    const node = id('opts')
    node.hidden = !kind
    if (!kind) return
    let list =
      kind === 'lang'
        ? languages
        : kind === 'theme'
          ? themes.map(T)
          : [
              'tour',
              'plugins',
              'ai',
              'canvas',
              'posts',
              'nav.pricing',
              'nav.developer',
              'color',
              'more',
              'faq',
              'guide',
              'guideP',
              'journal',
              'versions',
            ].map(T)
    node.innerHTML = list
      .map(
        (l, n) =>
          `<button class="${(kind === 'lang' && n === lang) || (kind === 'theme' && themes[n] === document.documentElement.dataset.theme) ? 'active' : ''}" data-opt="${n}">${kind === 'theme' ? `<b class="sample" data-theme="${themes[n]}"></b>` : ''}${l}</button>`,
      )
      .join('')
    node.onclick = (e) => {
      const b = e.target.closest('[data-opt]')
      if (!b) return
      const n = +b.dataset.opt
      if (kind === 'lang') {
        lang = n
        setting('lang', L[n])
        const url = new URL(location.href)
        if (url.searchParams.has('lang')) {
          url.searchParams.set('lang', L[n])
          history.replaceState(history.state, '', url)
        }
        translate()
      }
      if (kind === 'theme') {
        document.documentElement.dataset.theme = themes[n]
        setting('theme', themes[n])
        logos()
      }
      if (kind === 'hamb' && n >= 10)
        window.openDoc(['guide', 'plugin', 'journal', 'versions'][n - 10])
      else if (kind === 'hamb')
        go(
          [
            'tour',
            'ecosystem',
            'ai',
            'canvas',
            'posts',
            'pricing',
            'developer',
            'colors',
            'features',
            'faq',
          ][n],
        )
      menu('')
    }
  }
  function logos() {
    const night = !['light', 'pink'].includes(document.documentElement.dataset.theme)
    $$('[data-logo]').forEach((el) => (el.src = D[el.dataset.logo + (night ? 'White' : 'Ink')]))
    if (feature === 'three') showFeature()
    id('theme').innerHTML = ic(night ? 'Sun' : 'Moon')
    window.iconsUpdate?.()
  }
  function translate() {
    document.documentElement.lang = L[lang]
    if (!originalPage)
      document.title =
        'OrcaBox · ' + [T('a'), T('b'), T('c')].join([0, 2].includes(lang) ? '' : ' ')
    $$('[data-t]').forEach((e) => (e.textContent = T(e.dataset.t)))
    $$('[data-l]').forEach((e) => {
      e.title = T(e.dataset.l)
      e.setAttribute('aria-label', e.title)
    })
    $$('[data-p]').forEach((e) => (e.placeholder = T(e.dataset.p)))
    id('faqs').innerHTML = [1, 2, 3]
      .map(
        (n) =>
          `<details><summary>${T('q' + n)}<i>${ic('Plus')}</i></summary><p>${T('r' + n)}</p></details>`,
      )
      .join('')
    renderTabs()
    draw(false)
    renderCuts()
    window.refreshAll?.()
    window.renderSite?.()
    dirty = true
    tick()
  }
  function go(dest) {
    if (window.reading) {
      window.leaveDocs(dest)
      return
    }
    const y =
      dest === 'home'
        ? 0
        : dest === 'tour'
          ? id('landing').offsetHeight - stage.offsetHeight
          : id(dest).getBoundingClientRect().top + scrollY - 53
    window.scrollTo({ top: y, behavior: reduce.matches ? 'instant' : 'smooth' })
  }
  $$('[data-go]').forEach((el) => {
    el.onclick = (event) => {
      event.preventDefault()
      go(el.dataset.go)
    }
  })
  $$('.home').forEach((el) => (el.onclick = () => go('home')))
  for (const k of ['theme', 'lang', 'hamb']) id(k).onclick = () => menu(k)
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#lang,#theme,#hamb,#opts')) menu('')
  })
  const distance = (a, b) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b))
  function matchAsset(a) {
    if (filter === 'recent' && a.i < assets.length - 8) return false
    if (
      filter !== 'recent' &&
      filter !== 'all' &&
      (filter === 'fav' ? !likes.has(a.i) : a.type !== filter)
    )
      return false
    if (!term) return true
    const words = [a.name, a.terms, ...[...a.tags, a.type].flatMap((k) => W[k])]
      .join(' ')
      .toLowerCase()
    return term
      .toLowerCase()
      .split(/\s+/)
      .every(
        (w) =>
          words.includes(w) ||
          (/[\u4e00-\u9fa5]/.test(w) &&
            [...w].filter((c) => words.includes(c) && !'色的有在和我'.includes(c)).length >=
              Math.min(2, w.length)),
      )
  }
  function find() {
    let result = assets.filter(matchAsset)
    if (filter === 'recent') result.reverse()
    if (window.byName) result.sort((a, b) => a.name.localeCompare(b.name))
    if (window.grouped) result.sort((a, b) => a.type.localeCompare(b.type))
    if (hue !== null) {
      result.sort((a, b) => distance(a.h, hue) - distance(b.h, hue))
      result = result.filter((a, i) => distance(a.h, hue) < 44 || i < Math.min(3, result.length))
    }
    return result
  }
  // 先显示首屏内嵌的小图。原图解码完成后再切换，失败或断网时保留小图。
  const glassThumbs = new Map()
  for (const img of $$('img[data-preview]')) {
    const key = img.dataset.preview
    if (!glassThumbs.has(key)) {
      const thumb = new Image()
      thumb.src = img.src
      glassThumbs.set(key, thumb)
    }
  }
  const originals = new Map()
  function loadOriginal(key, priority) {
    if (!originals.has(key)) {
      const img = new Image()
      img.fetchPriority = priority
      img.src = D[key]
      const ready = img.decode().catch(async () => {
        img.src = D[key] + '?retry=1'
        await img.decode()
      })
      originals.set(key, ready.then(() => img.src))
    }
    return originals.get(key)
  }
  async function upgradePreview(img) {
    const key = img.dataset.gridKey ?? img.dataset.preview
    const src = await loadOriginal(key, img.closest('#fan') ? 'auto' : 'high')
    img.src = src
    const video = img.parentElement?.querySelector('video')
    if (video && img.closest('#flock')) video.poster = src
  }
  // 浏览器原生懒加载会提前取回整个可滚动网格。仅观察临近视口的卡片，
  // 允许过滤、重排、缩放和快速滚动随时改变当前需要的图片。
  const nearby = new IntersectionObserver(
    (entries) => {
      for (const { target: img, isIntersecting } of entries) {
        if (!isIntersecting) continue
        nearby.unobserve(img)
        upgradePreview(img).catch(() => {
          const thumb = glassThumbs.get(img.dataset.gridKey)
          if (thumb) img.src = thumb.src
        })
      }
    },
    { rootMargin: '200px 0px', scrollMargin: '180px 0px' },
  )
  function observePicture(image, key) {
    image.dataset.gridKey = key
    const thumb = glassThumbs.get(String(key))
    if (thumb) image.src = thumb.src
    nearby.observe(image)
  }
  function tile(a) {
    let el = document.createElement('div')
    el.className = 'tile'
    el.dataset.id = a.i
    el.setAttribute('role', 'option')
    el.setAttribute('aria-label', a.name)
    el.title = a.name
    el.innerHTML =
      (a.type === 'audio' ? wave(a) : '<img alt="" draggable="false">') +
      badge(a) +
      '<small class="ext">' +
      a.name.split('.').pop().toUpperCase() +
      '</small><div class="filename"><span>' +
      a.name +
      '</span><small>' +
      (a.type === 'audio' ? '48 kHz' : a.type === 'video' ? '800×500' : '') +
      '</small></div>' +
      btn('add', 'Plus', 'add') +
      btn('open', 'Expand', 'detail', 'zoom')
    const image = el.querySelector('img')
    if (image) {
      observePicture(image, a.key)
      if (a.type === 'image') {
        el.querySelector('.filename small').textContent = D.dimensions[a.key]?.join('×') ?? ''
      }
    }
    hoverMovie(el, a)
    return el
  }
  const nodes = assets.map(tile)
  function select(i, shift = false, multi = false, scroll = false) {
    if (i < 0) return
    const n = visible.findIndex((a) => a.i === i),
      base = visible.findIndex((a) => a.i === anchor)
    if (shift && base >= 0) {
      const range = visible.slice(Math.min(n, base), Math.max(n, base) + 1).map((a) => a.i)
      chosen = new Set(multi ? [...chosen, ...range] : range)
    } else {
      anchor = i
      if (multi) {
        if (chosen.has(i)) chosen.delete(i)
        else chosen.add(i)
      } else chosen = new Set([i])
    }
    focus = chosen.has(i) ? i : ([...chosen].pop() ?? -1)
    highlight()
    if (scroll) {
      const b = nodes[i].getBoundingClientRect(),
        w = wall.getBoundingClientRect()
      const top = id('glassbar').getBoundingClientRect().bottom
      if (b.top < top) wall.scrollTop += b.top - top - 6
      if (b.bottom > w.bottom) wall.scrollTop += b.bottom - w.bottom + 6
    }
  }
  function highlight() {
    visible.forEach((a) => {
      let n = nodes[a.i],
        yes = chosen.has(a.i)
      n.classList.toggle('pick', yes)
      n.setAttribute('aria-selected', yes)
      n.tabIndex = a.i === (focus < 0 ? visible[0].i : focus) ? 0 : -1
    })
    showInfo()
  }
  function heart(i) {
    const yes = likes.has(i)
    return btn('like', 'Heart', yes ? 'unlike' : 'like', yes ? 'loved' : '')
  }
  function showInfo() {
    const a = assets[focus],
      p = id('info')
    id('toBoard').disabled = a?.type !== 'image'
    if (!a) {
      p.innerHTML = ''
      p.hidden = mobile()
      return
    }
    p.hidden = false
    const variants = D.colors[a.key] || []
    const dimensions = D.dimensions[a.key]
    const dim =
      a.type === 'audio'
        ? '48 kHz · 2 ch'
        : a.type === 'video'
          ? '800 × 500 · 30 fps'
          : dimensions
            ? dimensions.join(' × ') + ' px'
            : ''
    const meta = a.type === 'image' ? D.sizes[a.key] + ' KB' : a.sec + ' s'
    p.innerHTML = `<button data-act="open" class="playart" aria-label="${T('detail')}">${pic(a)}<span class="overlay ${a.type === 'image' ? '' : 'always'}">${ic(a.type === 'image' ? 'Expand' : 'CirclePlay')}</span></button>
 <div class="group name"><b title="${a.name}">${a.name}</b>${heart(a.i)}</div>
 <div class="caption"><em>${dim}</em><em>${meta}</em></div><div class="tags">${a.tags.map((k) => `<button data-tag="${k}">${T(k)}</button>`).join('')}</div>
 ${a.type === 'audio' ? '' : `<div class="colors">${variants.map((v, j) => `<button aria-label="${T('color')} ${j + 1}" data-hue="${v[1] ?? a.h}" style="--c:${v[0]}"></button>`).join('')}</div>`}
 <button class="btn small" data-act="add">${ic('Plus')} ${T('add')}${chosen.size > 1 ? ' · ' + chosen.size : ''}</button>`
  }
  function sidebar() {
    if (window.librarySide) return window.librarySide()
    id('side').innerHTML = kinds
      .map(
        (k, n) =>
          `<button data-kind="${k}" class="${k === filter ? 'active' : ''}" aria-label="${T(k)}" title="${T(k)}">${ic(symbols[n])}<span>${T(k)}</span></button>`,
      )
      .join('')
  }
  function draw(animate = true, keep = false) {
    const old = new Map()
    if (animate && !reduce.matches && progress > 0.87)
      for (const a of visible) {
        let n = nodes[a.i]
        if (n.isConnected) old.set(n, n.getBoundingClientRect())
      }
    visible = find()
    if (!keep || !visible.some((a) => a.i === focus)) {
      anchor = focus = visible[0]?.i ?? -1
      chosen = new Set(focus < 0 ? [] : [focus])
    } else chosen = new Set([...chosen].filter((i) => visible.some((a) => a.i === i)))
    if (!keep) wall.scrollTop = 0
    gallery.replaceChildren(...visible.map((a) => nodes[a.i]))
    gallery.hidden = !visible.length
    id('bad').hidden = !!visible.length
    id('empty').textContent = T(filter === 'fav' && !likes.size ? 'noheart' : 'empty')
    id('count').textContent = visible.length
    id('current').textContent = T(filter)
    window.trackFilter?.()
    $('.tint').hidden = hue === null && !window.showTint
    id('untint').disabled = false
    id('tint').style.opacity = hue === null ? 0.7 : 1
    if (id('filter').value.trim() !== term) id('filter').value = term
    id('query').value = term
    sidebar()
    highlight()
    if (old.size) {
      let positions = visible.map((a) => nodes[a.i].getBoundingClientRect())
      visible.forEach((a, i) => {
        let el = nodes[a.i],
          o = old.get(el),
          r = positions[i]
        el.getAnimations().forEach((v) => v.cancel())
        el.animate(
          [
            o
              ? { transform: `translate(${o.x - r.x}px,${o.y - r.y}px)` }
              : { opacity: 0.15, transform: 'scale(.88)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 380, easing: 'cubic-bezier(.2,.76,.18,1)' },
        )
      })
    }
    dirty = true
    tick()
  }
  id('filter').oncompositionend = (e) => {
    term = e.target.value.trim()
    draw()
  }
  function search(text = '', kind = 'all') {
    term = text.trim()
    filter = kind
    hue = null
    draw()
  }
  function setHue(h) {
    hue = h
    id('tint').style.setProperty('--h', h)
    id('tint').value = h
    draw()
  }
  id('heroform').onsubmit = (e) => {
    e.preventDefault()
    search(id('query').value)
    id('query').blur()
    go('tour')
  }
  $$('[data-query]').forEach(
    (b) =>
      (b.onclick = () => {
        const k = b.dataset.query
        search(k === 'audio' ? '' : T(k), k === 'audio' ? 'audio' : 'all')
        go('tour')
      }),
  )
  id('filter').oninput = (e) => {
    if (e.isComposing) return
    term = e.target.value.trim()
    draw()
  }
  id('clear').onclick = id('reset').onclick = () => search()
  id('side').onclick = (e) => {
    const b = e.target.closest('[data-kind]')
    if (b) search('', b.dataset.kind)
  }
  id('untint').onclick = () => {
    hue = null
    draw()
  }
  let tintRAF
  id('tint').oninput = (e) => {
    let h = +e.target.value
    cancelAnimationFrame(tintRAF)
    tintRAF = requestAnimationFrame(() => setHue(h))
  }
  function zoom(v) {
    size = clamp(v, -1, 1)
    gallery.style.setProperty('--cols', (mobile() ? 3 : 4) - size)
    id('scaler').value = size
    id('scaler').style.setProperty('--v', (size + 1) * 50 + '%')
    dirty = true
    tick()
  }
  id('gridSize').onclick = () => zoom(size === 1 ? -1 : size + 1)
  id('expand').onclick = () => {
    if (focus !== -1) openAsset(focus)
    else toast('empty')
  }
  function toggleLike(i) {
    if (likes.has(i)) likes.delete(i)
    else likes.add(i)
    if (filter === 'fav') draw(true, true)
    else {
      showInfo()
      sidebar()
    }
  }
  id('info').onclick = (e) => {
    const b = e.target.closest('button')
    if (!b) return
    if (b.dataset.tag) search(T(b.dataset.tag))
    else if (b.dataset.hue) setHue(+b.dataset.hue)
    else if (b.dataset.act === 'like') toggleLike(focus)
    else if (b.dataset.act === 'open') openAsset(focus)
    else add([...chosen])
  }

  function add(ids, at = cuts.length) {
    if (!ids.length) return
    if (cuts.length + ids.length > 8) {
      toast('full')
      return
    }
    cuts.splice(at, 0, ...ids)
    renderCuts()
    toast('added')
    if (!reduce.matches)
      editor.animate([{ scale: '.99' }, { scale: '1.015' }, { scale: '1' }], {
        duration: 450,
        easing: 'ease-out',
      })
  }
  function renderCuts() {
    id('duration').textContent = cuts.length
      ? stamp(cuts.reduce((s, i) => s + assets[i].sec, 0))
      : ''
    belt.dataset.text = T(mobile() ? 'tap' : 'drop')
    belt.innerHTML = cuts
      .map(
        (i, n) =>
          `<div class="clip" data-slot="${n}" data-time="${stamp(assets[i].sec)}" role="button" tabindex="0" aria-label="${assets[i].name}">${pic(assets[i])}${btn('remove', 'X', 'remove')}</div>`,
      )
      .join('')
    id('sequence').disabled = !cuts.length
  }
  function begin(e) {
    if (e.button !== 0 || e.target.closest('button') || e.isPrimary === false || progress < 0.93)
      return
    const el = e.target.closest('.tile,.clip')
    if (!el && !gallery.contains(e.target)) return
    if (!el && e.pointerType === 'touch') return
    const slot = el?.dataset.slot
    drag = {
      el,
      slot,
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      last: [e.clientX, e.clientY],
      selection: [...chosen],
      copy: e.shiftKey || e.ctrlKey || e.metaKey,
      focus,
      active: false,
    }
  }
  function marquee() {
    if (!drag?.active || drag.el) return
    let [x, y] = drag.last,
      r = wall.getBoundingClientRect()
    r = {
      left: r.left,
      right: r.right,
      top: id('glassbar').getBoundingClientRect().bottom,
      bottom: r.bottom,
    }
    let a = clamp(Math.min(drag.x, x), r.left, r.right),
      b = clamp(Math.min(drag.y, y), r.top, r.bottom),
      c = clamp(Math.max(drag.x, x), r.left, r.right),
      d = clamp(Math.max(drag.y, y), r.top, r.bottom)
    Object.assign(ghost.style, {
      left: a + 'px',
      top: b + 'px',
      width: c - a + 'px',
      height: d - b + 'px',
    })
    chosen = new Set(drag.copy ? drag.selection : [])
    visible.forEach((item) => {
      const rect = nodes[item.i].getBoundingClientRect()
      if (rect.right > a && rect.left < c && rect.bottom > b && rect.top < d) chosen.add(item.i)
    })
    let f = [...chosen].pop() ?? -1
    if (focus !== f || drag.count !== chosen.size) {
      focus = f
      drag.count = chosen.size
      highlight()
    }
    const dy = y > r.bottom - 23 ? 8 : y < r.top + 23 ? -8 : 0
    if (dy && wall.scrollHeight > wall.clientHeight) {
      wall.scrollTop += dy
      hoverRAF = requestAnimationFrame(marquee)
    }
  }
  function move(e) {
    if (!drag || drag.id !== e.pointerId) return
    const x = e.clientX,
      y = e.clientY
    drag.last = [x, y]
    if (!drag.active) {
      if (Math.hypot(x - drag.x, y - drag.y) < 4) return
      drag.active = true
      ghost = document.createElement('div')
      document.body.appendChild(ghost)
      document.body.style.userSelect = 'none'
      if (drag.el) {
        const i = drag.slot != null ? cuts[+drag.slot] : +drag.el.dataset.id
        if (drag.slot == null && !chosen.has(i)) select(i)
        drag.ids = drag.slot != null ? [i] : [...chosen]
        ghost.className = 'ghost'
        ghost.innerHTML = pic(assets[i])
      } else ghost.className = 'marquee'
    }
    if (drag.el) {
      ghost.style.transform = `translate(${x - 52}px,${y - 38}px) rotate(-7deg)`
      const dest = document.elementFromPoint(x, y)
      editor.classList.toggle('over', editor.contains(dest))
      $$('.clip').forEach((b) => b.classList.toggle('over', b.contains(dest)))
    } else {
      cancelAnimationFrame(hoverRAF)
      marquee()
    }
  }
  let preventClick = false
  function end(e, cancel = false) {
    if (!drag) return
    const g = drag
    drag = null
    cancelAnimationFrame(hoverRAF)
    if (!g.active) return
    preventClick = true
    setTimeout(() => (preventClick = false), 60)
    ghost?.remove()
    ghost = null
    document.body.style.userSelect = ''
    editor.classList.remove('over')
    $$('.clip.over').forEach((el) => el.classList.remove('over'))
    if (cancel) {
      chosen = new Set(g.selection)
      focus = g.focus
      highlight()
      return
    }
    if (!g.el) {
      anchor = focus
      return
    }
    const target = document.elementFromPoint(e.clientX, e.clientY)
    if (!editor.contains(target)) return
    const at = +(target.closest('.clip')?.dataset.slot ?? cuts.length)
    if (g.slot == null) add(g.ids, at)
    else {
      const [item] = cuts.splice(+g.slot, 1)
      cuts.splice(at, 0, item)
      renderCuts()
    }
  }
  station.addEventListener('pointerdown', begin)
  document.addEventListener('pointermove', move)
  document.addEventListener('pointerup', (e) => end(e))
  for (const k of ['pointercancel', 'blur', 'resize', 'lostpointercapture'])
    window.addEventListener(k, (e) => end(e, true))
  document.addEventListener(
    'click',
    (e) => {
      if (preventClick) {
        e.preventDefault()
        e.stopPropagation()
        preventClick = false
      }
    },
    true,
  )
  gallery.onclick = (e) => {
    const target = e.target.closest('.tile')
    if (!target) {
      focus = -1
      chosen.clear()
      highlight()
      return
    }
    const i = +target.dataset.id,
      cmd = e.target.closest('[data-act]')?.dataset.act
    if (cmd === 'add') return add([i])
    if (cmd === 'open') return openAsset(i)
    const same = focus === i && chosen.size === 1
    select(i, e.shiftKey, e.metaKey || e.ctrlKey)
    if (mobile() && same) openAsset(i)
  }
  gallery.ondblclick = (e) => {
    let n = e.target.closest('.tile')
    if (n && !e.target.closest('button') && !dialog.open) openAsset(+n.dataset.id)
  }
  belt.onclick = (e) => {
    const b = e.target.closest('[data-slot]')
    if (!b) return
    if (e.target.closest('button')) {
      cuts.splice(+b.dataset.slot, 1)
      renderCuts()
    } else openSequence(+b.dataset.slot)
  }
  belt.onkeydown = (e) => {
    if (e.target.classList.contains('clip') && ['Enter', ' '].includes(e.key)) {
      e.preventDefault()
      e.target.click()
    }
  }
  belt.addEventListener(
    'wheel',
    (e) => {
      if (Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return
      let x = belt.scrollLeft
      belt.scrollLeft += e.deltaY
      if (x !== belt.scrollLeft) e.preventDefault()
    },
    { passive: false },
  )
  id('sequence').onclick = () => openSequence(0)
  let snd = null,
    bufferMap = {}
  function synth(a, offset = 0) {
    if (!window.AudioContext) return
    audioCtx ??= new AudioContext({ sampleRate: 48000 })
    audioCtx.resume().catch(() => {})
    const rain = a.key === 'a1',
      ctx = audioCtx
    if (!bufferMap[a.key]) {
      let b = ctx.createBuffer(2, ctx.sampleRate * a.sec, ctx.sampleRate)
      for (let ch = 0; ch < 2; ch++) {
        let data = b.getChannelData(ch),
          low = 0,
          mid = 0
        for (let i = 0; i < data.length; i++) {
          const t = i / ctx.sampleRate,
            w = Math.random() * 2 - 1
          low += 0.018 * (w - low)
          mid += 0.22 * (w - mid)
          const sw = 0.5 - 0.5 * Math.cos((t * 2 * Math.PI) / 3)
          data[i] =
            (rain
              ? (0.055 * w + mid * 0.17 + low * 0.19) * (0.84 + sw * 0.15)
              : (low * 1.4 + mid * 0.18 + w * 0.028) * (0.24 + 0.65 * sw)) *
            Math.min(1, t * 8, (a.sec - t) * 8)
        }
      }
      bufferMap[a.key] = b
    }
    snd = ctx.createBufferSource()
    snd.buffer = bufferMap[a.key]
    snd.connect(ctx.destination)
    snd.start(0, Math.min(offset, a.sec - 0.01))
  }
  function stopMedia() {
    if (snd) {
      snd.stop()
      snd.disconnect()
      snd = null
    }
    id('media').querySelector('video')?.pause()
    cancelAnimationFrame(slideTimer)
  }
  function cleanPlayer() {
    stopMedia()
    player = null
    id('media').replaceChildren()
    id('vc').replaceChildren()
  }
  function close() {
    dialog.close()
    cleanPlayer()
  }
  dialog.oncancel = (e) => {
    e.preventDefault()
    close()
  }
  dialog.querySelector('.close').onclick = close
  dialog.onclick = (e) => {
    if (e.target === dialog) {
      let r = dialog.getBoundingClientRect()
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        close()
    }
  }
  function openAsset(i) {
    if (i == null || i < 0) return
    const list =
      visible.some((a) => a.i === i) && progress > 0.86
        ? visible.map((a) => a.i)
        : assets.map((a) => a.i)
    launch(list, list.indexOf(i), false)
  }
  function openSequence(n) {
    if (cuts.length) launch(cuts.slice(), n, true)
  }
  function launch(list, n, seq) {
    cleanPlayer()
    if (!dialog.open) dialog.showModal()
    player = { list, n, seq, elapsed: 0, running: false }
    loadClip(n)
  }
  function loadClip(n, offset = 0, auto = true) {
    stopMedia()
    const p = player
    p.n = (n + p.list.length) % p.list.length
    p.elapsed = offset
    const a = assets[p.list[p.n]],
      m = id('media'),
      bar = id('vc')
    m.innerHTML = a.type === 'video' ? '' : pic(a)
    if (a.type === 'video') {
      const el = makeVideo(a, false)
      m.append(el)
      el.currentTime = offset
    }
    if (!reduce.matches) m.animate([{ opacity: 0.5 }, { opacity: 1 }], { duration: 240 })
    const transport =
      btn('play', 'Play', 'play') +
      '<input id="scrub" type="range" min="0" max="1000" value="0" aria-label="' +
      T('play') +
      '">'
    bar.innerHTML = p.seq
      ? `${transport}<em id="elapsed"></em>${btn('prev', 'ChevronLeft', 'back')}${btn('next', 'ChevronRight', 'next')}`
      : `<strong>${a.name}</strong>${a.type === 'image' ? '' : transport}${btn('prev', 'ChevronLeft', 'back')}${btn('next', 'ChevronRight', 'next')}${heart(a.i)}<button class="btn small" data-act="add" title="${T('add')}">${ic('Plus')}<span>${T('add')}</span></button>`
    p.running = false
    if (id('scrub')) {
      id('scrub').oninput = (e) => {
        let s = (p.total * e.target.value) / 1000,
          n = 0
        while (p.seq && n < p.list.length - 1 && s >= assets[p.list[n]].sec) {
          s -= assets[p.list[n]].sec
          n++
        }
        if (p.seq && n !== p.n) {
          loadClip(n, s, p.running)
          return
        }
        let run = p.running
        stopMedia()
        p.running = false
        p.elapsed = s
        const v = m.querySelector('video')
        if (v) v.currentTime = s
        if (run) togglePlayback()
        else paintPlay()
      }
      p.total = p.seq ? p.list.reduce((s, i) => s + assets[i].sec, 0) : a.sec
      p.prefix = p.seq ? p.list.slice(0, p.n).reduce((s, i) => s + assets[i].sec, 0) : 0
      if (auto) togglePlayback()
      else paintPlay()
    }
  }
  function paintPlay() {
    const p = player
    if (!p || !id('scrub')) return
    const r = clamp((p.prefix + p.elapsed) / p.total)
    id('scrub').value = r * 1000
    id('scrub').style.setProperty('--v', r * 100 + '%')
    if (id('elapsed'))
      id('elapsed').textContent = stamp(p.prefix + p.elapsed) + ' / ' + stamp(p.total)
    const w = $('#media .bars')
    if (w) w.style.opacity = p.running ? 0.7 + 0.27 * Math.sin(p.elapsed * 7) : 0.9
  }
  function advance() {
    const p = player
    if (!p?.running) return
    const a = assets[p.list[p.n]],
      v = $('#media video')
    p.elapsed = v && !v.ended ? v.currentTime : (performance.now() - p.start) / 1000
    if (p.elapsed >= a.sec || v?.ended) {
      if (p.seq && p.n < p.list.length - 1) {
        loadClip(p.n + 1)
        return
      }
      p.elapsed = a.sec
      togglePlayback()
      return
    }
    paintPlay()
    slideTimer = requestAnimationFrame(advance)
  }
  function togglePlayback() {
    const p = player
    if (!p || !id('scrub')) return
    const a = assets[p.list[p.n]],
      v = $('#media video')
    if (p.running) {
      stopMedia()
      p.running = false
      paintPlay()
    } else {
      if (p.elapsed >= a.sec - 0.005) {
        loadClip(p.seq ? 0 : p.n)
        return
      }
      p.running = true
      p.start = performance.now() - p.elapsed * 1000
      if (v) v.play().catch(() => {})
      if (a.type === 'audio') synth(a, p.elapsed)
      slideTimer = requestAnimationFrame(advance)
    }
    const b = $('#vc [data-act=play]')
    b.innerHTML = ic(p.running ? 'Pause' : 'Play')
    b.title = T(p.running ? 'pause' : 'play')
    b.setAttribute('aria-label', b.title)
  }
  id('vc').onclick = (e) => {
    let b = e.target.closest('button')
    if (!b || !player) return
    const cmd = b.dataset.act,
      i = player.list[player.n]
    if (cmd === 'play') togglePlayback()
    if (cmd === 'prev' || cmd === 'next') loadClip(player.n + (cmd === 'prev' ? -1 : 1))
    if (cmd === 'like') {
      toggleLike(i)
      b.outerHTML = heart(i)
    }
    if (cmd === 'add') {
      close()
      add([i])
      if (
        scrollY < id('landing').offsetHeight - stage.offsetHeight - 16 ||
        scrollY > id('landing').offsetHeight - stage.offsetHeight + 50
      )
        go('tour')
    }
  }
  id('media').onclick = togglePlayback
  document.addEventListener('keydown', (e) => {
    const k = e.key,
      mod = e.ctrlKey || e.metaKey
    if (
      window.reading ||
      id('donationDialog').open ||
      id('panel').open ||
      id('findbox').open ||
      e.isComposing ||
      id('reader').open ||
      id('extension').open
    )
      return
    if (e.key === 'Escape' && drag) {
      end(e, true)
      return
    }
    if (e.key === 'Escape' && openMenu) {
      menu('')
      return
    }
    if (e.target.matches('input,textarea,select,[contenteditable=true]')) return
    if (dialog.open) {
      if (!player) return
      if (k === 'ArrowLeft' || k === 'ArrowRight') {
        e.preventDefault()
        loadClip(player.n + (k === 'ArrowLeft' ? -1 : 1))
      }
      if (k === ' ') {
        e.preventDefault()
        togglePlayback()
      }
      return
    }
    if (
      progress < 0.92 ||
      scrollY > id('landing').offsetHeight - stage.offsetHeight + 120 ||
      openMenu
    )
      return
    if (['=', '+', '-', '9'].includes(k) && (mod || k !== '9')) {
      e.preventDefault()
      zoom(k === '9' ? 0 : size + (k === '-' ? -1 : 1))
      return
    }
    if (
      !visible.length ||
      e.target.closest('.clip,a') ||
      (e.target.closest('button') && ['Enter', ' '].includes(k))
    )
      return
    if (mod && k.toLowerCase() === 'a') {
      e.preventDefault()
      chosen = new Set(visible.map((a) => a.i))
      focus = visible[0].i
      highlight()
      return
    }
    if (k === 'Escape') {
      chosen.clear()
      focus = -1
      highlight()
      return
    }
    if (k === ' ' || k === 'Enter') {
      e.preventDefault()
      openAsset(focus)
      return
    }
    if (mod && !e.shiftKey && ['ArrowLeft', 'ArrowRight'].includes(k)) return
    const col = gallery.classList.contains('aslist') ? 1 : (mobile() ? 3 : 4) - size,
      n = Math.max(
        0,
        visible.findIndex((a) => a.i === focus),
      )
    const dest = {
      Home: 0,
      End: visible.length - 1,
      ArrowUp: n >= col ? n - col : n,
      ArrowDown: n + col < visible.length ? n + col : n,
      ArrowRight: n % col === col - 1 ? n : n + 1,
      ArrowLeft: n % col === 0 ? n : n - 1,
    }[k]
    if (dest != null) {
      e.preventDefault()
      select(visible[clamp(dest, 0, visible.length - 1)].i, e.shiftKey, mod, true)
    }
  })

  const colors = id('fan'),
    wheel = id('wheel'),
    fanItems = new Map(),
    photos = assets.filter((a) => a.type === 'image')
  let fanHue = 206,
    fanDown = null
  function updateColor(h) {
    fanHue = h
    wheel.value = h
    wheel.style.setProperty('--h', h)
    const list = photos.slice().sort((a, b) => distance(a.h, h) - distance(b.h, h))
    const slots = [0, -1, 1, -2, 2, -3, 3, -4, 4, -5, 5]
    for (const [i, b] of fanItems) {
      const pos = list.findIndex((a) => a.i === i),
        s = slots[pos] ?? (i % 2 ? -6 : 6),
        d = Math.abs(s)
      b.style.transform = `translate3d(${s * (mobile() ? 61 : 66)}%,${d * d * 2.4}%,0) rotate(${s * 6.2}deg) scale(${1 - 0.045 * d})`
      b.style.zIndex = slots.length - pos
      b.style.opacity = d > 5 ? '0' : '1'
      b.disabled = d > 5
    }
    $$('#swatches button').forEach((b) => b.classList.toggle('sel', distance(+b.dataset.h, h) < 14))
  }
  for (const a of photos) {
    const b = document.createElement('button')
    const img = new Image()
    img.alt = ''
    img.draggable = false
    observePicture(img, a.key)
    b.append(img)
    b.setAttribute('aria-label', a.name)
    b.onclick = () => {
      if (!preventClick) openAsset(a.i)
    }
    colors.appendChild(b)
    fanItems.set(a.i, b)
  }
  id('swatches').innerHTML = [354, 23, 50, 95, 170, 206, 243, 305]
    .map((h) => `<button aria-label="${h}°" data-h="${h}" style="--c:hsl(${h} 76% 56%)"></button>`)
    .join('')
  id('swatches').onclick = (e) => {
    if (e.target.dataset.h) updateColor(+e.target.dataset.h)
  }
  wheel.oninput = () => updateColor(+wheel.value)
  colors.onpointerdown = (e) => {
    fanDown = { x: e.clientX, h: fanHue }
  }
  colors.onpointermove = (e) => {
    if (!fanDown || Math.abs(fanDown.x - e.clientX) < 6) return
    fanDown.moved = true
    updateColor(Math.round((fanDown.h + (fanDown.x - e.clientX) * 0.55 + 1080) % 360))
  }
  function endFan() {
    if (fanDown?.moved) {
      preventClick = true
      setTimeout(() => (preventClick = false), 60)
    }
    fanDown = null
  }
  window.addEventListener('pointerup', endFan)
  window.addEventListener('pointercancel', endFan)
  id('match').onclick = () => {
    filter = 'all'
    term = ''
    setHue(fanHue)
    go('tour')
  }
  function renderTabs() {
    id('tabs').innerHTML = ['folders', 'three', 'plugins']
      .map(
        (k, i) =>
          `<button data-feature="${k}" class="${k === feature ? 'active' : ''}" aria-expanded="${k === feature}"><b>${ic(['FolderHeart', 'Boxes', 'Layers'][i])}${T(k)}</b><span><small>${T(k + 'D')}</small></span></button>`,
      )
      .join('')
    showFeature()
  }
  // 选中演示后才加载 WebGL，切换到其他功能时释放画布。
  const demo = id('modelDemo')
  let modelTimer
  function updatePoster() {
    const waiting = demo.open && demo.inert
    id('shot').disabled = waiting
    $('#shot small').textContent = T(waiting ? 'threeLoading' : feature === 'three' ? 'three' : 'preview')
    $('[data-feature="three"] small').textContent = T(feature === 'three' && !demo.open ? 'threeFallback' : 'threeD')
  }
  function closeStage() {
    clearTimeout(modelTimer)
    demo.close()
    demo.replaceChildren()
    updatePoster()
  }
  // 整窗前后沿用同一画布，保留当前视角和播放进度。
  function toggleStage() {
    const frame = demo.querySelector('iframe')
    if (!frame || demo.inert) return
    const expand = !demo.matches(':modal')
    demo.close()
    if (expand) demo.showModal()
    else demo.open = true
    frame.toggleAttribute('data-expanded', expand)
    frame.focus({ preventScroll: true })
  }
  demo.oncancel = (e) => {
    e.preventDefault()
    if (demo.matches(':modal')) toggleStage()
  }
  function showFeature() {
    const theme = document.documentElement.dataset.theme
    const img = $('#shot img')
    img.src = feature === 'three' && !['light', 'pink'].includes(theme) ? D.threeDark : D[feature]
    img.alt = T(feature)
    if (feature !== 'three') {
      closeStage()
      return
    }
    let frame = demo.querySelector('iframe')
    if (!frame) {
      const context = document.createElement('canvas').getContext('webgl2')
      if (!context) return updatePoster()
      context.getExtension('WEBGL_lose_context')?.loseContext()
      frame = document.createElement('iframe')
      demo.open = true
      demo.inert = true
      modelTimer = setTimeout(closeStage, 20000)
      frame.addEventListener('model-ready', () => {
        clearTimeout(modelTimer)
        demo.inert = false
        updatePoster()
      }, { once: true })
      frame.addEventListener('model-expand', toggleStage)
      frame.src = 'assets/site/model-preview.html?v=e6fdc592687b'
      demo.append(frame)
    }
    frame.dataset.theme = theme
    frame.lang = L[lang]
    frame.title = T('three')
    demo.setAttribute('aria-label', frame.title)
    updatePoster()
  }
  id('tabs').onclick = (e) => {
    let b = e.target.closest('button')
    if (!b || b.dataset.feature === feature) return
    feature = b.dataset.feature
    $$('[data-feature]').forEach((item) => {
      item.classList.toggle('active', item === b)
      item.setAttribute('aria-expanded', item === b)
    })
    showFeature()
    if (feature === 'three' && e.isTrusted) {
      const view = id('model-preview')
      const rect = view.getBoundingClientRect()
      if (rect.top < 78 || rect.bottom > innerHeight)
        view.scrollIntoView({ block: 'center', behavior: reduce.matches ? 'instant' : 'smooth' })
    }
    const img = $('#shot img')
    if (!reduce.matches)
      img.animate(
        [
          { opacity: 0.25, transform: 'scale(1.045)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 530, easing: 'ease-out' },
      )
  }
  id('shot').onclick = () => {
    cleanPlayer()
    id('media').replaceChildren($('#shot img').cloneNode())
    dialog.showModal()
  }
  $('.outro').innerHTML = [19, 20, 14, 9]
    .map((k) => `<img alt="" loading="lazy" src="${D[k]}">`)
    .join('')
  // 直接接管静态首帧中的按钮，不重建卡片或重新播放入场动画。
  const floatEls = $$('#flock .loose')
  const heroMap = [1, 0, 5, 4, 2, 3, 6, 7]
  const placements = (prefix) =>
    floatEls.map(({ style }) =>
      ['x', 'y', 'w', 'ratio', 'angle'].map((key) => Number(style.getPropertyValue(prefix + key))),
    )
  const layout = placements('--')
  const compact = placements('--m-')
  floatEls.forEach((el, n) => {
    const a = assets[heroMap[n]]
    const button = el.querySelector('button')
    button.onclick = () => openAsset(a.i)
    if (!originalPage && a.type === 'video' && !reduce.matches) {
      const video = makeVideo(a)
      video.poster = glassThumbs.get(a.key).src
      button.append(video)
    }
  })
  let lastCover,
    metrics,
    ux = 0,
    uy = 0,
    mx = 0,
    my = 0,
    lastMode = -1
  function measure() {
    const width = stage.clientWidth,
      height = stage.clientHeight,
      top = station.offsetTop
    const factor = mobile() ? 0.98 : 0.93
    const win = station.offsetWidth,
      dx = station.offsetLeft
    const range = Math.max(1, id('landing').offsetHeight - height)
    const items = (mobile() ? compact : layout).map(([x, y, w, ratio, rotation], n) => {
      const index = heroMap[n]
      let tile = nodes[index].isConnected
        ? nodes[index]
        : gallery.children[index % Math.max(1, visible.length)]
      let x1 = innerWidth / 2,
        y1 = height * 0.5,
        w1 = 100,
        h1 = 85
      if (tile) {
        let node = tile
        x1 = 0
        y1 = 0
        while (node && node !== station) {
          x1 += node.offsetLeft
          y1 += node.offsetTop
          node = node.offsetParent
        }
        w1 = tile.offsetWidth
        h1 = tile.offsetHeight
        x1 += w1 / 2
        y1 += h1 / 2 - wall.scrollTop
        if (y1 > height * 0.86 || y1 < 0) y1 = height * 0.5
      }
      let initialW = ((width * w) / 100) * (mobile() ? 1.023 : 1.057)
      if (width / height > 1.9) initialW = Math.min(initialW, height * 0.31)

      return {
        x0: (width * x) / 100,
        y0: (height * y) / 100,
        x1,
        y1,
        w1,
        h1,
        r: rotation,
        w: initialW,
        h: initialW * ratio,
      }
    })
    items.forEach(({ w, h }, n) => {
      const el = floatEls[n]
      el.style.width = w + 'px'
      el.style.height = h + 'px'
    })
    metrics = { width, height, range, top, factor, win, dx, items }
    dirty = false
  }
  function tick() {
    if (!raf) raf = requestAnimationFrame(frame)
  }
  function frame() {
    raf = 0
    if (window.reading) return
    const y = scrollY
    if (metrics && !dirty && progress === 1 && y >= metrics.range) return
    if (dirty) measure()
    const { height, range, top, factor, win, dx, items } = metrics
    const p = clamp(y / range)
    const natural =
      hue === null &&
      !term &&
      filter === 'all' &&
      wall.scrollTop < 10 &&
      size === 0 &&
      !reduce.matches
    if (progress <= 0.08 !== p <= 0.08) {
      stage.classList.toggle('quiet', p > 0.08)
      syncFilm(p)
    }
    if (progress !== 1 && p === 1) window.warmGrid?.()
    progress = p
    stage.classList.toggle('parked', p >= 1)
    if (p > 0.08) loadGlassThumbs()
    const staticView = reduce.matches,
      op = ease(clamp((p - 0.06) / 0.52)),
      k = staticView ? p : 1 - Math.pow(1 - clamp(p / 0.98), 1.45),
      dy = (height * (height < 635 ? 0.912 : 0.826) - top) * (1 - k)
    const scale = staticView ? 1 : factor + (1 - factor) * k,
      angle = staticView ? 0 : 22 * (1 - k)
    station.style.transform =
      p >= 1
        ? 'none'
        : `translate3d(0,${dy}px,0) perspective(1550px) rotateX(${angle}deg) scale(${scale})`
    const head = $('.hero'),
      flying = id('flock'),
      prompt = $('.intour')
    head.style.transform = `translate(-50%,calc(-50% - ${staticView ? 0 : height * 0.255 * op}px)) scale(${1 - 0.09 * op})`
    head.style.opacity = 1 - op
    prompt.style.opacity = 1 - clamp(p * 6)

    const settling = natural ? ease(clamp((p - 0.82) / 0.085)) : ease(clamp((p - 0.42) / 0.22))
    let mask = natural ? Math.max(1 - ease(clamp(p / 0.26)), ease(clamp((p - 0.79) / 0.065))) : 1
    if (mask !== lastCover) {
      lastCover = mask
      gallery.style.setProperty('--cover', mask)
    }
    const mode = p < 0.55 ? 0 : p < 0.88 ? 1 : 2
    if (mode !== lastMode) {
      head.inert = !!mode
      station.inert = mode < 2
      flying.inert = !!mode
      prompt.inert = p > 0.2
      lastMode = mode
    }
    prompt.style.visibility = p > 0.14 ? 'hidden' : ''
    document.body.classList.toggle('scrolled', y > 36)
    if (!stage.classList.contains('ready')) stage.classList.add('ready')
    if (p > 0.99) {
      flying.style.visibility = 'hidden'
      return
    }
    flying.style.visibility = ''
    mx += (ux - mx) * 0.095
    my += (uy - my) * 0.095
    const t = staticView ? 0 : ease(clamp((p - 0.08) / 0.78))
    items.forEach((q, n) => {
      let el = floatEls[n],
        r = q.r,
        weight = ((n % 3) + 1) * 5,
        blend = t,
        px = (q.x0 + mx * weight) * (1 - blend) + (dx + win / 2 + (q.x1 - win / 2) * scale) * blend,
        py = (q.y0 + my * weight) * (1 - blend) + (top + dy + q.y1 * scale) * blend
      const sx = 1 - blend + (blend * q.w1 * scale) / q.w,
        sy = 1 - blend + (blend * q.h1 * scale) / q.h
      el.style.transform = `translate3d(${px - q.w / 2}px,${py - q.h / 2}px,0) rotate(${r * (1 - blend)}deg) scale(${sx},${sy})`
      el.style.opacity = staticView ? 1 - ease(clamp((p - 0.08) / 0.3)) : 1 - settling
      el.firstElementChild.style.animationPlayState = p > 0.05 ? 'paused' : 'running'
    })
    if (Math.abs(mx - ux) + Math.abs(my - uy) > 0.003) tick()
  }
  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'mouse' && progress < 0.7 && !reduce.matches) {
        ux = e.clientX / innerWidth - 0.5
        uy = e.clientY / innerHeight - 0.5
        tick()
      }
    },
    { passive: true },
  )
  window.addEventListener(
    'scroll',
    () => {
      if (!window.reading && (progress < 1 || !metrics || scrollY < metrics.range)) tick()
    },
    { passive: true },
  )
  document.addEventListener(
    'scroll',
    (e) => {
      const el = e.target === document ? document.documentElement : e.target
      el.classList.add('scrolling')
      clearTimeout(el.hideScroll)
      el.hideScroll = setTimeout(() => el.classList.remove('scrolling'), 380)
      if (el === wall && progress < 1) dirty = true
    },
    { capture: true, passive: true },
  )
  window.addEventListener('resize', () => {
    dirty = true
    zoom(size)
    renderCuts()
    showInfo()
  })
  const observer = new IntersectionObserver(
    (es) =>
      es.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('visible')
          observer.unobserve(en.target)
        }
      }),
    { threshold: 0.08 },
  )
  $$('.reveal').forEach((el) => observer.observe(el))
  $$('[data-i]').forEach((el) => (el.innerHTML = ic(el.dataset.i)))
  $$('[data-img]').forEach((el) => (el.src = D[el.dataset.img]))
  document.body.classList.toggle('windows', /Win/.test(navigator.platform))
  gallery.setAttribute('role', 'listbox')
  gallery.setAttribute('aria-multiselectable', 'true')
  window.addEventListener('load', () => {
    showInfo()
    dirty = true
    tick()
  })
  logos()
  translate()
  updateColor(206)
  zoom(0)
  tick()
  const film = $('#flock video')
  let heroStarted = false
  function loadHero() {
    if (heroStarted) return
    heroStarted = true
    const images = $$('#flock img[data-preview], #folder img[data-preview]')
    // 图片已从页面头部开始加载。视频使用同一个原生播放器，避免另发预取请求。
    void Promise.allSettled(images.map(upgradePreview))
    syncFilm()
  }
  function syncFilm(value = progress) {
    if (!film || !heroStarted) return
    if (value <= 0.08 && !document.hidden && !window.reading && !reduce.matches)
      film.play().catch(() => {})
    else film.pause()
  }
  document.addEventListener('visibilitychange', () => syncFilm())
  reduce.addEventListener('change', () => syncFilm())
  if (!originalPage) loadHero()
  document.body.classList.toggle('embedded', window.self !== window.top)
  stage.addEventListener('click', (event) => {
    if (progress > 0.54 && progress < 0.88 && event.target === stage) go('tour')
  })
  dirty = true
  tick()

  // 网页交互示例只使用预设素材，不访问本机资料库
  const tag = (k, s = 'span') => `<${s}>${T(k)}</${s}>`,
    line = (i, k) => ic(i) + tag(k)
  const action = (a, k, i, cls = '', param = '') =>
    `<button class="${cls}" data-do="${a}" data-param="${param}" title="${T(k)}" aria-label="${T(k)}">${i ? ic(i) : ''}${cls.includes('icon') ? '' : tag(k)}</button>`
  function flash(el) {
    if (el && !reduce.matches)
      el.animate(
        [
          { opacity: 0.45, translate: '0 8px' },
          { opacity: 1, translate: 'none' },
        ],
        { duration: 370, easing: 'cubic-bezier(.18,.78,.24,1)' },
      )
  }
  function listen(el, handlers) {
    el.onclick = (e) => {
      const b = e.target.closest('[data-do]')
      if (b) handlers[b.dataset.do]?.(b.dataset.param, b, e)
    }
  }
  const $desk = $('.desktop')
  window.librarySide = () => {
    const row = (k, s, a, param = '', amt = '', cls = '') =>
      `<button class="${cls} ${a === 'filter' && filter === param ? 'active' : ''}" data-do="${a}" data-param="${param}" title="${T(k)}">${line(s, k)}${amt !== '' ? `<small>${amt}</small>` : ''}</button>`
    id('side').innerHTML =
      `<div class="sidehead"><img loading="lazy" src="${D.orca}" alt="">OrcaBox Studio ${ic('ChevronDown')}</div>` +
      row('all', 'Tags', 'filter', 'all', assets.length) +
      row('star', 'Heart', 'filter', 'fav', likes.size, 'indent') +
      row('recent', 'Clock3', 'filter', 'recent', '', 'indent') +
      row('tags', 'Tags', 'tags') +
      row('posts', 'BookMarked', 'go', 'posts', postItems.length) +
      row('collections', 'FolderOpen', 'go', 'features') +
      `<div class="sideCaption">${ic('ChevronDown')} ${T('roots')}</div>` +
      ['image', 'video', 'audio']
        .map((k, i) =>
          row(
            k,
            innerWidth <= 1000 ? ['Image', 'Film', 'AudioLines'][i] : 'Folder',
            'filter',
            k,
            assets.filter((a) => a.type === k).length,
            'indent src',
          ),
        )
        .join('') +
      `<div class="sideEnd">${row('board', 'Blend', 'go', 'canvas')}${action('go', 'settings', 'Settings', 'icon', 'ai')}</div>`
  }
  listen(id('side'), {
    filter: (k) => search('', k),
    go,
    tags: () => {
      changeAI(1)
      go('ai')
    },
  })
  id('sideToggle').onclick = () => {
    $desk.classList.toggle('noside')
    dirty = true
    tick()
  }
  id('inspector').onclick = () => {
    $desk.classList.toggle('compact')
    dirty = true
    tick()
  }
  id('toBoard').onclick = () => {
    if (assets[focus]?.type === 'image') {
      setReference(assets[focus].key)
      centerScene()
      toast('drawn')
    }
  }
  id('toggler').onclick = () => {
    window.showTint = $('.tint').hidden
    if (!window.showTint) hue = null
    draw(false, true)
  }
  id('untint').onclick = () => {
    hue = null
    window.showTint = false
    draw()
  }
  function gridLayout(list) {
    gallery.classList.toggle('aslist', list)
    id('asList').classList.toggle('active', list)
    id('gridSize').classList.toggle('active', !list)
    wall.scrollTop = 0
    dirty = true
    tick()
    flash(gallery)
  }
  id('gridSize').onclick = () => gridLayout(false)
  id('asList').onclick = () => gridLayout(true)
  id('scaler').oninput = (e) => {
    if (gallery.classList.contains('aslist')) gridLayout(false)
    zoom(+e.target.value)
  }
  for (const [name, d] of [
    ['minusSize', -1],
    ['plusSize', 1],
  ])
    id(name).onclick = () => {
      gridLayout(false)
      zoom(size + d)
    }
  id('sorter').onclick = () => {
    window.byName = !window.byName
    id('sorter').classList.toggle('active', window.byName)
    draw()
  }
  id('groupBtn').onclick = id('filters').onclick = () => {
    window.grouped = !window.grouped
    $('#groupBtn span').dataset.t = window.grouped ? 'byType' : 'none'
    $('#groupBtn span').textContent = T($('#groupBtn span').dataset.t)
    id('filters').classList.toggle('active', window.grouped)
    draw()
  }
  id('clear').onclick = () => {
    window.showTint = window.byName = window.grouped = false
    $('#groupBtn span').dataset.t = 'none'
    $('#groupBtn span').textContent = T('none')
    id('sorter').classList.remove('active')
    id('filters').classList.remove('active')
    gridLayout(false)
    zoom(0)
    search()
  }
  const installed = new Set(D.plug.map((p, i) => i).slice(0, 13)),
    off = new Set()
  let pfilter = 'installed',
    expanded = -1
  function iconSource(i) {
    return (
      (['light', 'pink'].includes(document.documentElement.dataset.theme) && D['pl' + i]) ||
      D['p' + i]
    )
  }
  function iconP(i) {
    return `<img loading="lazy" class="pi" data-pic="${i}" src="${iconSource(i)}" alt="">`
  }
  window.iconsUpdate = () => $$('[data-pic]').forEach((el) => (el.src = iconSource(el.dataset.pic)))
  function dock() {
    id('dock').innerHTML = [13, 5, 1, 3, 0, 2, 6, 7, 14]
      .map(
        (i, j) =>
          `<button data-plug="${i}" aria-label="${T('plug' + i)}" style="--r:${(j - 4) * 4}deg;--y:${(j - 4) ** 2 * 1.35}px;--dl:${j * 0.047}s">${iconP(i)}<span>${T('plug' + i)}</span></button>`,
      )
      .join('')
  }
  id('dock').onclick = (e) => {
    const b = e.target.closest('[data-plug]')
    if (!b) return
    expanded = +b.dataset.plug
    pfilter = installed.has(expanded) ? 'installed' : 'discover'
    id('pquery').value = ''
    pluginList(true)
    const n = $('.pluginRow.open')
    id('pbody').scrollTop = n.offsetTop - 55
    $('.pluginbg').scrollIntoView({
      behavior: reduce.matches ? 'instant' : 'smooth',
      block: 'center',
    })
  }
  function pluginList(reset = false) {
    const choices = [
      ['discover', 'LayoutGrid'],
      ['installed', 'Puzzle'],
      ['enabled', 'CircleCheck'],
      ['disabled', 'CircleDashed'],
      ['ext', 'Unplug'],
      ['built', 'Boxes'],
    ]
    const matches = (key, i) =>
      ({
        discover: i >= 13,
        installed: installed.has(i),
        enabled: installed.has(i) && !off.has(i),
        disabled: off.has(i),
        ext: i >= 13 && installed.has(i),
        built: i < 13,
      })[key]
    const all = D.plug.map((_, i) => i),
      query = id('pquery').value.toLowerCase().trim()
    id('pnav').innerHTML = choices
      .map(
        ([k, i]) =>
          `<button data-do="filter" data-param="${k}" class="${k === pfilter ? 'on' : ''}" title="${T(k)}">${line(i, k)}<em>${all.filter((n) => matches(k, n)).length}</em></button>`,
      )
      .join('')
    const list = all.filter(
      (i) =>
        matches(pfilter, i) &&
        (!query ||
          [D.plug[i], ...W['plug' + i], T('pd' + i)].join(' ').toLowerCase().includes(query)),
    )
    let node = id('pbody'),
      scroll = node.scrollTop
    node.innerHTML =
      `<div class="phead"><b>${T(pfilter)}</b><em>${list.length}</em></div>` +
      (list
        .map(
          (i) =>
            `<div class="pluginRow ${expanded === i ? 'open' : ''}"><button data-do="expand" data-param="${i}" aria-expanded="${expanded === i}">${iconP(i)}<div><b>${T('plug' + i)}</b> <small>${T(i < 13 ? 'built' : 'ext')}</small><p>${T('pd' + i)}</p><em>v${D.pluginMeta[i]} · OrcaBox</em></div></button>${installed.has(i) ? `<button class="toggle" role="switch" aria-checked="${!off.has(i)}" aria-label="${T('plug' + i)}" data-do="toggle" data-param="${i}"></button>` : action('install', 'installedLocal', 'Download', 'violet', i)}</div>`,
        )
        .join('') || `<div class="nothing">${ic('Puzzle')} ${T('noPlugin')}</div>`)
    node.scrollTop = reset ? 0 : scroll
    if (reset) flash(node)
  }
  listen(id('pnav'), {
    filter: (k) => {
      pfilter = k
      expanded = -1
      pluginList(true)
    },
  })
  id('pquery').oninput = () => pluginList(true)
  listen(id('pbody'), {
    toggle: (v, b) => {
      const n = +v
      if (off.has(n)) off.delete(n)
      else off.add(n)
      b.setAttribute('aria-checked', !off.has(n))
      if (['enabled', 'disabled'].includes(pfilter)) pluginList()
      else {
        const counts = $$('#pnav em')
        counts[2].textContent = installed.size - off.size
        counts[3].textContent = off.size
      }
    },
    install: (v) => {
      installed.add(+v)
      pluginList()
      toast('simInstalled')
    },
    expand: (v) => {
      expanded = expanded === +v ? -1 : +v
      pluginList()
    },
  })
  function pricing() {
    const prices = getPlanPrices(L[lang])
    id('prices').innerHTML = ['free', 'dev', 'pro']
      .map((k, i) => {
        const base = 'pricing.' + k + '.',
          key = (s) => base + s
        const cost = k === 'free'
          ? `<div class="cost offer"><b>${prices.free}</b><span>${T(key('list'))} <del>${prices.list}</del></span></div>`
          : `<div class="cost"><b>${prices[k]}</b> ${tag(key('per'))}</div>`
        if (k === 'pro')
          return `<article class="proPlan">${tag(key('name'), 'h3')}${cost}<div class="proMark" aria-hidden="true"><img loading="lazy" alt="" src="${D['Micro-OInk']}"></div><div class="waiting">${line('Clock3', 'proPending')}</div></article>`
        const description = T(key('desc')).replace('{price}', prices[k])
        return `<article>${tag(key('name'), 'h3')}${cost}<p>${description}</p><ul>${[1, 2, 3, 4, 5, 6, 7].map((n) => `<li>${!i && n === 7 ? action('coffee', key('f7'), 'Heart', 'coffeeLink') : line('Check', key('f' + n))}</li>`).join('')}</ul>${action('jump', key('cta'), 'ArrowUpRight', 'btn', i ? 'developer' : 'download')}</article>`
      })
      .join('')
    id('bio').innerHTML =
      `<small>${T('dev.label')}</small><h3>GarryKai ${tag('dev.role')}</h3>${tag('dev.bio', 'p')}<div>${action('copy', 'dev.wechat', 'MessageCircle', 'contact')}${[
        ['GitHub', 'github.com/GarryGit888'],
        [T('afd'), 'afdian.com/a/garrykai_888'],
        ['X', 'x.com/Garrykaix'],
        ['Bilibili', 'space.bilibili.com/11074718'],
        [T('dev.xhs'), 'www.xiaohongshu.com/user/profile/600255b20000000001004b60'],
      ]
        .map(
          ([k, u]) =>
            `<a href="https://${u}" target="_blank" rel="noopener">${k} ${ic('ArrowUpRight')}</a>`,
        )
        .join('')}</div>`
  }
  async function copyValue(text) {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      let ta = document.createElement('textarea')
      ta.value = text
      document.body.append(ta)
      ta.select()
      const ok = document.execCommand('copy')
      ta.remove()
      if (!ok) {
        prompt(T('copyText'), text)
        return
      }
    }
    toast('copied')
  }
  listen(id('prices'), { jump: go, coffee: (_, b) => openSponsor(b) })
  listen(id('bio'), { copy: () => copyValue(atob(D.wx)) })

  // 按客户端的模型目录、智能标签审核与反推窗口分别演示
  let aiPage = 0,
    modelPage = 0,
    apiEnabled = true,
    server = 'LM Studio',
    threshold = 75,
    promptPage = 0,
    subject = 0
  const aiTabs = ['models', 'autoTags', 'promptTab', 'mcp']
  const models = [
    ['vision', 'Qwen3-VL 4B'],
    ['vision', 'Qwen3-VL 8B'],
    ['aiSearch', 'Chinese-CLIP · Q4'],
    ['aiSearch', 'Chinese-CLIP · INT8'],
    ['asr', 'Qwen3-ASR 0.6B'],
    ['asr', 'SenseVoice-Small'],
    ['asr', 'Qwen3-ASR 1.7B'],
    ['tts', 'Kokoro-82M v1.1'],
    ['tts', 'MeloTTS'],
    ['tts', 'ChatTTS'],
    ['tts', 'IndexTTS 2.5'],
  ]
  const modelState = [100, 0, 100],
    apiOptions = ['GPT-4o', 'Gemini 2.5 Flash', 'Qwen3-VL'],
    assignments = [0, 1, 2]
  const reviewTags = [
      ['people', 'glasses', 'red', 'fashion', 'outdoor'],
      ['sea', 'surf', 'blue', 'nature', 'outdoor'],
      ['product', 'sneaker', 'orange', 'studio', 'fashion'],
    ],
    scores = [99, 95, 89, 80, 69],
    removed = new Set(),
    included = [true, true, true]
  const captions = [
    [
      '青蓝色天空下的低角度街头人像，模特戴花朵墨镜，身穿红色上衣和黑色外套。正午阳光形成深色阴影，红青对比，杂志摄影质感。',
      'Low-angle fashion portrait under a teal sky. Floral sunglasses, red shirt and black jacket. Hard sunlight, deep shadows and bold complementary colors, editorial photography.',
    ],
    [
      '近距离海浪摄影，青蓝色海水，白色浪花在画面中翻卷。高速快门凝固水滴，明亮自然光，层次丰富。',
      'Close-up ocean photography, turquoise water and white foam folding across the frame. Fast shutter speed, frozen droplets, bright natural light and rich texture.',
    ],
    [
      '一只白色运动跑鞋悬浮在浅灰背景前，鞋底带橙色细节。斜向构图，柔和棚灯，商业产品摄影。',
      'A white running shoe suspended against a pale grey backdrop, orange sole accents. Diagonal composition, soft studio lighting, commercial product photography.',
    ],
  ]
  const storedPrompts = {}
  function promptFor(i, n) {
    return (
      storedPrompts[i + '-' + n] ??
      (n === 3
        ? JSON.stringify(
            {
              subject: assets[i].title,
              prompt: captions[i][1],
              negative_prompt: 'blur, watermark, distorted proportions',
            },
            null,
            2,
          )
        : n === 2
          ? 'blur, watermark, distorted proportions, low detail'
          : captions[i][n])
    )
  }
  const tabGroup = (items, n, cmd) =>
    items
      .map(
        (k, j) =>
          `<button data-do="${cmd}" data-param="${j}" aria-pressed="${j === n}">${T(k)}</button>`,
      )
      .join('')
  const aiStage = id('aistage')
  aiStage.style.setProperty('--background', 'url(' + new URL(D[9], document.baseURI).href + ')')
  function changeAI(n) {
    aiPage = +n
    renderAI()
    flash(aiStage)
  }
  listen(id('aitabs'), { ai: changeAI })
  function modelMarkup() {
    const pages = ['local', 'localsvc', 'api']
    let main = ''
    if (modelPage === 0)
      main = `<div class="modelgroup">${models.map(([k, m], i) => `<div class="model"><i class="emblem">${ic({ vision: 'ScanSearch', aiSearch: 'Images', asr: 'AudioLines', tts: 'Volume2' }[k])}</i><div><b>${m}</b>${tag(k, 'small')}${[7, 8, 9].includes(i) ? tag('runtime', 'small') : ''}</div><div id="state${i}">${modelButton(i)}</div></div>`).join('')}</div>`
    if (modelPage === 1)
      main = `<p>${T('svcD')}</p>${['LM Studio', 'Ollama'].map((s, n) => `<button class="model server" data-do="svc" data-param="${s}" aria-pressed="${server === s}">${ic('Cpu')}<div><b>${s}</b><small>127.0.0.1:${n ? '11434' : '1234'}</small></div>${ic(server === s ? 'CircleCheck' : 'CircleDashed')}</button>`).join('')}`
    if (modelPage === 2)
      main = `<div class="model"><div>${tag('allowApi', 'b')}${tag('apiD', 'small')}</div><button data-do="api" class="toggle" aria-label="${T('allowApi')}" role="switch" aria-checked="${apiEnabled}"></button></div>${['promptTab', 'autoTags', 'aiPost'].map((k, i) => `<label class="model">${tag(k, 'b')}<select data-model="${i}" ${apiEnabled ? '' : 'disabled'}>${apiOptions.map((m, j) => `<option ${j === assignments[i] ? 'selected' : ''}>${m}</option>`).join('')}</select></label>`).join('')}`
    return `<div class="inner shell modelbox"><div class="apphead group">${ic('Settings')}${tag('settings', 'b')}${ic('ChevronRight')}${tag('models')}<small>${T('demo')}</small></div><div class="modelpane"><div class="modelmenu">${pages.map((k, i) => action('mode', k, ['HardDrive', 'Cpu', 'Cloud'][i], modelPage === i ? 'on' : '', i)).join('')}</div><div class="modelbody"><h3>${T(pages[modelPage])}</h3>${main}</div></div></div>`
  }
  function modelButton(i) {
    let v = modelState[i] || 0
    if (v === 100) return `<span class="done">${line('Check', 'installed')}</span>`
    if (v > 0)
      return `<div class="downloading"><progress max="100" value="${v}"></progress>${v}%</div>`
    return action(
      'model',
      [7, 8, 9].includes(+i) ? 'installedLocal' : 'dlmodel',
      'ArrowDownToLine',
      'tinybtn',
      i,
    )
  }
  function downloadModel(i) {
    if (modelState[i]) return
    let t = setInterval(() => {
      modelState[i] = Math.min(100, (modelState[i] || 0) + 5)
      if (id('state' + i)) id('state' + i).innerHTML = modelButton(i)
      if (modelState[i] === 100) {
        clearInterval(t)
        toast('simInstalled')
      }
    }, 75)
  }
  function tagsFor(i) {
    return reviewTags[i].filter((k, j) => scores[j] >= threshold && !removed.has(i + k))
  }
  function tagCards() {
    return reviewTags
      .map(
        (ks, i) =>
          `<div class="tagcard ${included[i] ? 'selected' : ''}"><button class="group" data-do="include" data-param="${i}" aria-pressed="${included[i]}">${ic(included[i] ? 'CircleCheck' : 'CircleDashed')}${assets[i].name}</button><img loading="lazy" src="${D[assets[i].key]}" alt="${assets[i].name}"><div>${tagsFor(
            i,
          )
            .map(
              (k) =>
                `<button data-do="reject" data-param="${i + k}" title="${T('remove')}">${T(k)} ${ic('X')}</button>`,
            )
            .join('')}</div></div>`,
      )
      .join('')
  }
  function tagMarkup() {
    return `<div class="inner shell tagbox"><b class="eyepiece">${line('Sparkles', 'autoTags')}</b>${tag('tagTitle', 'h3')}<label class="confidence group">${tag('confidence')}<input id="cutoff" type="range" value="${threshold}" min="50" max="99" style="--v:${((threshold - 50) / 49) * 100}%"><output>${threshold}%</output></label><div class="tagcards">${tagCards()}</div><div class="endline">${action('reset', 'reset', 'RotateCcw', 'icon')}${action('apply', 'applyTags', 'Check', 'violet')}</div></div>`
  }
  function promptMarkup() {
    return `<div class="inner shell promptbox"><div class="pimage">${pic(assets[subject])}<div>${[0, 1, 2].map((i) => `<button data-do="subject" aria-label="${assets[i].name}" aria-pressed="${i === subject}" data-param="${i}">${pic(assets[i])}</button>`).join('')}</div></div><div class="ptext"><h3>${line('WandSparkles', 'reverse')}</h3><small>${assets[subject].name} · Qwen3-VL 4B · ${T('demo')}</small><div class="minitabs">${tabGroup(['zhCN', 'enUS', 'negative', 'JSON'], promptPage, 'prompt')}</div><textarea id="prompts" aria-label="${T('promptTab')}" spellcheck="false"></textarea><div class="endline">${action('pcopy', 'copyP', 'Copy', 'softbtn')}${action('psave', 'saveP', 'Check', 'violet')}</div></div></div>`
  }
  // MCP 入口和工具名遵循客户端。这个演示仅访问内嵌的示例素材。
  const clients = ['Codex', 'Claude Desktop', 'Cursor']
  const samples = [
    { key: 'mcpSmart', title: 'mcpAskSea', call: 'semantic_search', keys: [20, 30, 22] },
    { key: 'mcpSimilar', title: 'mcpAskMountains', call: 'find_similar_assets', keys: [1, 18, 31] },
    { key: 'mcpColors', title: 'mcpAskPalette', call: 'get_asset_palette', keys: [3] },
  ]
  const mcpDemo = { client: 0, task: 0, on: true }
  function clientMark(n) {
    return n === 2
      ? `<img loading="lazy" src="${D['cursor-brand']}" alt="">`
      : ic(n === 0 ? 'm-openai' : 'm-claude')
  }
  function mcpNode(content, name, cls) {
    return `<div class="mcpNode ${cls}"><i>${content}</i><strong>${name}</strong></div>`
  }
  function mcpDiagram() {
    const line = `<div class="mcpWire"><i></i><b></b></div>`
    const index = mcpDemo.client
    return `<div class="mcpDiagram">
  ${mcpNode(clientMark(index), clients[index], 'client-' + index)}${line}
  ${mcpNode(ic('m-mcp'), T('mcp'), 'protocol')}${line}
  ${mcpNode(`<img loading="lazy" src="${D.orca}" alt="">`, 'OrcaBox', 'mcpLibrary')}
 </div>`
  }
  function mcpAnswer() {
    const task = samples[mcpDemo.task]
    if (!mcpDemo.on)
      return `<div class="mcpIdle">${ic('Unplug')}${tag('mcpIdle', 'p')}${action('mcpService', 'mcpStart', 'Play', 'violet')}</div>`
    const photos = task.keys
      .map((key) => {
        const a = assets.find((x) => x.key === key)
        return `<button data-do="mcpOpen" class="mcpPhoto" data-param="${a.i}" aria-label="${T('detail')} ${a.name}" title="${T('detail')}">
  <img loading="lazy" src="${D[key]}" alt=""><span>${a.name}</span>${ic('Expand')}</button>`
      })
      .join('')
    const palette =
      task.call === 'get_asset_palette'
        ? `<div class="mcpPalette">${D.colors[task.keys[0]].map(([hex]) => `<button title="${T('copyText')} ${hex}" aria-label="${T('copyText')} ${hex}" data-do="mcpCopy" data-param="${hex}"><i style="--swatch:${hex}"></i><span>${hex.toUpperCase()}</span></button>`).join('')}</div>`
        : ''
    return `<div class="mcpAsk">${ic('MessageCircle')}${tag(task.title, 'b')}</div>
  <div class="mcpAnswer">${ic('CircleCheck')}<code>${task.call}</code></div>
  <div class="mcpPhotos">${photos}${palette}</div>`
  }
  function mcpMarkup() {
    const { on, client, task } = mcpDemo
    const guide = D.guide.find((d) => d.id === 'ai').chunks.find((c) => c[1].startsWith('MCP'))[0]
    return `<div id="mcpDemo" class="inner shell ${on ? '' : 'is-off'}">
  <div class="apphead group">${ic('m-mcp')}${tag('mcpServiceTitle', 'b')}${tag('demo', 'small')}
  <a href="docs.html#/guide/ai/${guide}" data-book="guide/ai/${guide}">${T('mcpDocs')}${ic('ArrowUpRight')}</a></div>
  <div class="mcpBody">
   <div class="mcpSide">
    <div class="mcpStatus"><div><b><i></i>${T(on ? 'mcpRunning' : 'mcpStopped')}</b><code>127.0.0.1:38471/mcp</code></div>
     <button type="button" class="toggle" data-do="mcpService" role="switch" aria-checked="${on}" aria-label="${T(on ? 'mcpStop' : 'mcpStart')}" title="${T(on ? 'mcpStop' : 'mcpStart')}"></button>
    </div>
    <div class="clientPick">
     ${tag('mcpClient', 'h4')}
     <div class="mcpClients">${clients
       .map(
         (
           name,
           i,
         ) => `<button class="client-${i}" data-do="mcpPick" data-param="${i}" aria-pressed="${i === client}">
      <i>${clientMark(i)}</i><span>${name}</span>${i === client ? ic('Check') : ''}</button>`,
       )
       .join('')}</div>
    </div>
    <div class="mcpScope">${tag('mcpPermissions', 'h4')}<p>${line('Check', 'mcpQuery')}</p><p>${line('Check', 'mcpPreview')}</p></div>
   </div>
   <div class="mcpMain">
    ${mcpDiagram()}
    <div class="mcpTabs">${tabGroup(
      samples.map((d) => d.key),
      task,
      'mcpQuery',
    )}</div>
    <div id="mcpAnswer" aria-live="polite">${mcpAnswer()}</div>
   </div>
  </div>
 </div>`
  }
  function showProtocolFlow() {
    if (reduce.matches || !mcpDemo.on) return
    $$('.mcpWire').forEach((el, n) => {
      const dot = el.querySelector('i'),
        distance = el.clientWidth - 6
      dot.animate(
        [
          { transform: 'translateX(0)', opacity: 0 },
          { opacity: 1, offset: 0.22 },
          { opacity: 1, offset: 0.76 },
          { transform: `translateX(${distance}px)`, opacity: 0 },
        ],
        { duration: 520, delay: n * 440, easing: 'ease-in-out' },
      )
    })
    $$('.mcpPhoto,.mcpPalette').forEach((el, i) =>
      el.animate(
        [
          { opacity: 0.15, transform: 'translateY(5px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 420, delay: i * 65, fill: 'backwards', easing: 'cubic-bezier(.18,.78,.24,1)' },
      ),
    )
  }
  function pickTask(n) {
    mcpDemo.task = +n
    $$('.mcpTabs button').forEach((b, i) => b.setAttribute('aria-pressed', i === +n))
    id('mcpAnswer').innerHTML = mcpAnswer()
    showProtocolFlow()
  }
  function focusMcp(selector) {
    const restore =
      aiStage.contains(document.activeElement) && document.activeElement.matches(':focus-visible')
    renderAI()
    if (restore) aiStage.querySelector(selector)?.focus({ preventScroll: true })
  }
  function pickClient(index) {
    mcpDemo.client = +index
    focusMcp(`[data-do="mcpPick"][data-param="${index}"]`)
  }
  function toggleMcp() {
    mcpDemo.on = !mcpDemo.on
    focusMcp('.mcpStatus button')
  }

  function renderAI() {
    const lead = $('#ai .intro .desc')
    lead.dataset.t = aiPage === 3 ? 'mcpServiceDescription' : 'aiD'
    lead.textContent = T(lead.dataset.t)
    const note = aiStage.nextElementSibling
    note.dataset.t = aiPage === 3 ? 'mcpNote' : 'mock'
    note.textContent = T(note.dataset.t)
    id('aitabs').innerHTML = tabGroup(aiTabs, aiPage, 'ai')
    id('aitabs').lastElementChild.insertAdjacentHTML('afterbegin', ic('m-mcp'))
    aiStage.innerHTML = [modelMarkup, tagMarkup, promptMarkup, mcpMarkup][aiPage]()
    if (aiPage === 3) {
      if (!mcpDemo.on) $$('.mcpTabs button').forEach((b) => (b.disabled = true))
      showProtocolFlow()
    }
    if (aiPage === 2) id('prompts').value = promptFor(subject, promptPage)
    if (aiPage === 1) refreshTags()
  }
  function refreshTags() {
    $('.tagbox [data-do=view]')?.remove()
    $('.tagcards').innerHTML = tagCards()
    $('[data-do=apply]').disabled = !included.some((v, i) => v && tagsFor(i).length)
  }
  aiStage.oninput = (e) => {
    const el = e.target
    if (el.id === 'cutoff') {
      threshold = +el.value
      el.style.setProperty('--v', ((threshold - 50) / 49) * 100 + '%')
      $('.confidence output').textContent = threshold + '%'
      refreshTags()
    }
    if (el.matches('select')) assignments[el.dataset.model] = el.selectedIndex
  }
  listen(aiStage, {
    mcpService: toggleMcp,
    mcpPick: pickClient,
    mcpQuery: pickTask,
    mcpOpen: (v) => openAsset(+v),
    mcpCopy: copyValue,
    mode: (n) => {
      modelPage = +n
      renderAI()
      flash($('.modelbody'))
    },
    model: downloadModel,
    api: () => {
      apiEnabled = !apiEnabled
      renderAI()
    },
    svc: (s) => {
      server = s
      renderAI()
    },
    include: (v) => {
      included[v] = !included[v]
      refreshTags()
    },
    reject: (v) => {
      removed.add(v)
      refreshTags()
    },
    reset: () => {
      threshold = 75
      included.fill(true)
      removed.clear()
      renderAI()
    },
    apply: () => {
      included.forEach((yes, i) => {
        if (yes) assets[i].tags = [...new Set([...assets[i].tags, ...tagsFor(i)])]
      })
      draw(false, true)
      toast('tagResult')
      const i = included.findIndex((v, j) => v && tagsFor(j).length)
      $('.tagbox .endline').insertAdjacentHTML(
        'afterbegin',
        action('view', 'applied', 'ArrowUpRight', 'softbtn', i),
      )
      $('[data-do=apply]').disabled = true
    },
    view: (i) => {
      returnToLib(+i)
      if (!mobile()) $desk.classList.remove('compact')
    },
    subject: (i) => {
      subject = +i
      renderAI()
      flash($('.pimage>img'))
    },
    prompt: (n) => {
      promptPage = +n
      renderAI()
      flash(id('prompts'))
    },
    pcopy: () => copyValue(id('prompts').value),
    psave: () => {
      storedPrompts[subject + '-' + promptPage] = id('prompts').value
      toast('saved')
    },
  })

  // 灵感画布，参考节点与成图节点均可拖动
  let refKey = 'ref5',
    drawerOpen = true,
    ratio = 1,
    refTimer = 0,
    showResult = true,
    busy = false,
    positions = [
      [0.245, 0.52],
      [0.692, 0.51],
    ]
  const resizeBoard = new ResizeObserver(paintNodes)
  const scene = id('scene'),
    scenefoot = id('scenefoot'),
    refs = Array.from({ length: 17 }, (_, i) => 'ref' + i)
  function refTitle(k) {
    return k === 'ref5'
      ? T('headphones')
      : W[k]
        ? T(k)
        : assets.find((a) => a.key === k)?.name || ''
  }
  function drawRefs(term = '') {
    id('refgrid').innerHTML =
      [...refs, ...assets.filter((a) => a.type === 'image').map((a) => a.key)]
        .filter((k) => refTitle(k).toLowerCase().includes(term.toLowerCase()))
        .map(
          (k) =>
            `<button class="refthumb" draggable="true" title="${T('sampleRef')}" data-do="ref" data-param="${k}" aria-pressed="${k === refKey}"><img loading="lazy" src="${D[k]}" alt=""><div>${refTitle(k)}</div></button>`,
        )
        .join('') || tag('empty')
  }
  function setReference(k) {
    clearTimeout(refTimer)
    busy = false
    refKey = String(+k) === String(k) ? +k : k
    showResult = refKey === 'ref5'
    ratio = 1
    positions = [
      [showResult ? 0.245 : 0.5, 0.52],
      [0.692, 0.51],
    ]
    drawCanvas()
    flash(id('n0'))
  }
  function drawCanvas() {
    const prevScroll = id('refgrid')?.scrollTop || 0,
      prevTerm = id('refterm')?.value || ''
    scene.classList.toggle('drawerClosed', !drawerOpen)
    scene.innerHTML = `<div class="canvashead"><div class="group">${action('drawer', 'asset', 'Folder', 'tinybtn')}${ic('Blend')}<b>${T('board')}</b><small>${T('saved')}</small></div><div class="group">${action('replay', 'replay', 'CirclePlay', 'icon')}<small>API · ${T('demo')}</small>${action('back', 'see', 'Columns2', 'tinybtn')}</div></div>
 <div id="refbox"><div class="group">${line('Folder', 'drawer')}${action('drawer', 'close', 'X', 'icon')}</div><label class="field">${ic('Search')}<input id="refterm" type="search" placeholder="${T('appSearch')}" aria-label="${T('appSearch')}"></label><div id="refgrid"></div></div>
 <div id="workbench"><div id="surface"><svg class="wire" width="100%" height="100%"><path id="connection"/></svg>
 <button id="n0" data-node="0" class="graphnode" title="${T('ref')}"><small>${line('Image', 'ref')} · ${refTitle(refKey)}</small><img loading="lazy" draggable="false" alt="${refTitle(refKey)}" src="${D[refKey]}"></button>
 <button id="n1" data-node="1" class="graphnode" ${showResult || busy ? '' : 'hidden'} title="${T('result')}"><small>${line('Image', 'result')}<span>16:9 · 2K</span></small><img loading="lazy" draggable="false" alt="${T('result')}" src="${D.output}"></button></div>
 <div class="composer"><div class="group">${action('drawer', 'ref', 'Plus', 'tinybtn')}<div class="mention"><img loading="lazy" src="${D[refKey]}" alt="">@${refTitle(refKey)}</div></div><p>${T(showResult || busy ? 'brief' : 'drawHint')}</p><div class="group">${line('Image', 'gen')}<em>16:9 · 2K</em>${action('replay', 'replay', 'Play', 'tinybtn')}</div></div>
 <div class="canvasbar group">${action('drawer', 'drawer', 'PanelLeft', 'icon')}${action('reset', 'reset', 'Focus', 'icon')}${action('minus', 'smaller', 'Minus', 'icon')}<span id="zoomValue"></span>${action('plus', 'bigger', 'Plus', 'icon')}${action('preview', 'detail', 'Maximize2', 'icon')}</div></div>`
    drawRefs(prevTerm)
    id('refgrid').scrollTop = prevScroll
    id('refterm').value = prevTerm
    id('refterm').oninput = (e) => drawRefs(e.target.value)
    scenefoot.innerHTML =
      action('replay', 'replay', 'RotateCw', 'softbtn') +
      action('save', 'returnLib', 'FolderInput', 'btn small')
    scenefoot.lastChild.disabled = !showResult
    scene.classList.toggle('busy', busy)
    resizeBoard.disconnect()
    resizeBoard.observe(id('workbench'))
    requestAnimationFrame(paintNodes)
  }
  function paintNodes() {
    const s = id('surface')
    if (!s) return
    const w = s.clientWidth,
      h = s.clientHeight,
      points = []
    for (let i = 0; i < 2; i++) {
      const n = id('n' + i)
      n.style.width = ratio * (i ? 50 : 32) + '%'
      const dw = n.offsetWidth / 2,
        dh = n.offsetHeight / 2,
        x = clamp(w * positions[i][0], dw, w - dw),
        y = clamp(h * positions[i][1], dh + 22, h - dh)
      n.style.left = x + 'px'
      n.style.top = y + 'px'
      points.push([i ? x - dw : x + dw, y])
    }
    const [[x, y], [a, b]] = points
    id('connection').setAttribute(
      'd',
      showResult || busy ? `M${x} ${y} C${x + 44} ${y} ${a - 44} ${b} ${a} ${b}` : '',
    )
    id('zoomValue').textContent = Math.round(ratio * 100) + '%'
  }
  let moving = null
  scene.onpointerdown = (e) => {
    const n = e.target.closest('[data-node]')
    if (!n || e.button !== 0) return
    const j = +n.dataset.node,
      box = id('surface').getBoundingClientRect()
    n.setPointerCapture(e.pointerId)
    moving = { n, j, x: e.clientX, y: e.clientY, box, start: positions[j].slice() }
    n.classList.add('moving')
  }
  scene.onpointermove = (e) => {
    if (!moving) return
    const { j, box, start, x, y } = moving
    positions[j] = [
      clamp(start[0] + (e.clientX - x) / box.width),
      clamp(start[1] + (e.clientY - y) / box.height),
    ]
    paintNodes()
  }
  scene.onlostpointercapture =
    scene.onpointerup =
    scene.onpointercancel =
      () => {
        moving?.n.classList.remove('moving')
        moving = null
      }
  scene.onkeydown = (e) => {
    const n = e.target.closest('[data-node]')
    if (!n || !e.key.startsWith('Arrow')) return
    e.preventDefault()
    const p = positions[n.dataset.node]
    let i = ['ArrowUp', 'ArrowDown'].includes(e.key) ? 1 : 0
    p[i] = clamp(p[i] + (['ArrowLeft', 'ArrowUp'].includes(e.key) ? -0.03 : 0.03))
    paintNodes()
  }
  function centerScene() {
    window.scrollTo({
      top:
        scene.getBoundingClientRect().top +
        scrollY -
        Math.max(82, (innerHeight - scene.offsetHeight) / 2),
      behavior: reduce.matches ? 'instant' : 'smooth',
    })
  }
  function replay() {
    centerScene()
    clearTimeout(refTimer)
    refKey = 'ref5'
    positions = [
      [0.245, 0.52],
      [0.692, 0.51],
    ]
    ratio = 1
    busy = true
    showResult = false
    drawCanvas()
    refTimer = setTimeout(
      () => {
        busy = false
        showResult = true
        scene.classList.remove('busy')
        scenefoot.lastChild.disabled = false
        flash(id('n1'))
      },
      reduce.matches ? 30 : 1650,
    )
  }
  function addAsset(key, title, h) {
    const old = assets.find((a) => a.key === key)
    if (old) return old.i
    const a = {
      key,
      title,
      name: title + (key === 'output' ? '.webp' : '.jpg'),
      h,
      type: 'image',
      i: assets.length,
      tags: key === 'output' ? ['orange', 'product', 'headphones', 'sea'] : ['posts'],
      terms: title,
      sec: 3,
    }
    assets.push(a)
    nodes.push(tile(a))
    return a.i
  }
  function returnToLib(i) {
    id('clear').click()
    select(i, false, false, true)
    $desk.classList.remove('noside')
    go('tour')
    requestAnimationFrame(() => {
      if (visible.some((a) => a.i === i)) select(i, false, false, true)
    })
  }
  function showImage(key) {
    cleanPlayer()
    id('media').innerHTML = `<img loading="lazy" alt="${T('detail')}" src="${D[key]}">`
    dialog.showModal()
  }
  const canvasOps = {
    drawer: () => {
      drawerOpen = !drawerOpen
      scene.classList.toggle('drawerClosed', !drawerOpen)
      requestAnimationFrame(paintNodes)
    },
    ref: (k) => setReference(k),
    back: () => go('tour'),
    preview: () => showImage(showResult ? 'output' : refKey),
    save: () => {
      if (showResult) {
        returnToLib(addAsset('output', 'OrcaBox-Studio-01', 24))
        toast('collectOk')
      }
    },
    reset: () => setReference(refKey),
    plus: () => {
      ratio = clamp(ratio + 0.1, 0.65, 1.32)
      paintNodes()
    },
    minus: () => {
      ratio = clamp(ratio - 0.1, 0.65, 1.32)
      paintNodes()
    },
    replay,
  }
  listen(scene, canvasOps)
  listen(scenefoot, canvasOps)
  window.addEventListener('resize', paintNodes)
  // 帖子及分栏阅读
  const postItems = D.posts,
    reader = id('reader'),
    social = id('social'),
    bookmarks = new Set(),
    collected = new Set(),
    notes = new Set()
  let activePost = 0,
    imageNumber = 0,
    postMode = 0,
    postFilter = '',
    sizeMode = 0
  function renderPosts() {
    social.innerHTML = `<div class="floatbar" id="postbar"><div class="toolbar">${ic('BookMarked')}${tag('posts', 'b')}<em>${postItems.length}</em><div class="group resizer">${action('less', 'smaller', 'Minus', 'icon')}<input id="postsize" type="range" value="${sizeMode}" min="-1" max="1" aria-label="${T('zoom')}">${action('more', 'bigger', 'Plus', 'icon')}</div>${action('jump', 'all', 'PanelLeft', 'icon', 'tour')}</div>
 <div class="filterrow"><label class="minisearch">${ic('Search')}<input id="postsearch" type="search" placeholder="${T('appSearch')}" aria-label="${T('posts')}"></label><div class="minitabs">${tabGroup(['masonry', 'star', 'read'], postMode, 'postmode')}</div></div></div><div id="postwall"></div>`
    id('postsearch').value = postFilter
    id('postsearch').oninput = (e) => {
      postFilter = e.target.value
      drawWall()
    }
    id('postsize').oninput = (e) => postZoom(+e.target.value)
    postZoom(sizeMode)
    window.attachBlur?.(id('postbar'))
  }
  function postZoom(n) {
    sizeMode = clamp(n, -1, 1)
    id('postsize').value = sizeMode
    id('postsize').style.setProperty('--v', (sizeMode + 1) * 50 + '%')
    drawWall()
  }
  function author(i) {
    return postItems[i][1]
  }
  function postList() {
    return postItems
      .map((_, i) => i)
      .filter(
        (i) =>
          (postMode !== 1 || bookmarks.has(i)) &&
          [T('title' + i), T('body' + i), author(i)]
            .join(' ')
            .toLowerCase()
            .includes(postFilter.trim().toLowerCase()),
      )
  }
  function drawWall() {
    const list = postList(),
      total = clamp((mobile() ? 2 : innerWidth < 1000 ? 4 : 5) - sizeMode, 1, 6),
      columns = Array.from({ length: total }, () => [])
    list.forEach((i, n) => columns[n % total].push(i))
    id('postwall').innerHTML = list.length
      ? columns
          .map(
            (arr) =>
              `<div>${arr
                .map((i) => {
                  const pics = postItems[i][2]
                  return `<button class="post" data-do="post" data-param="${i}"><div><img src="${D[pics[0]]}" loading="lazy" alt=""><em>${ic('Images')} ${pics.length}</em></div><div>${ic('Users')}<div>${tag('title' + i, 'b')}<small>${author(i)}</small></div><i>${bookmarks.has(i) ? ic('Heart') : '𝕏'}</i></div></button>`
                })
                .join('')}</div>`,
          )
          .join('')
      : `<div class="nothing">${T(!bookmarks.size && postMode === 1 ? 'noheart' : 'empty')}</div>`
  }
  function readPost(n, image = 0) {
    activePost = n
    imageNumber = image
    const pics = postItems[n][2],
      key = pics[image],
      yes = bookmarks.has(n),
      got = collected.has(n)
    reader.innerHTML = `<div class="readimage"><img loading="lazy" src="${D[key]}" alt="${T('title' + n)}">${action('prev', 'back', 'ChevronLeft', 'icon')}${action('next', 'next', 'ChevronRight', 'icon')}<em>${image + 1} / ${pics.length}</em></div>
 <div class="readpane"><div class="group">${ic('Users')}<b>${author(n)} <small>𝕏</small></b>${action('bookmark', yes ? 'unlike' : 'savepost', 'Heart', yes ? 'icon loved' : 'icon')}${action('close', 'close', 'X', 'icon')}</div>
 <div class="readtext">${tag('title' + n, 'h3')}${tag('body' + n, 'p')}<div class="notes" ${notes.has(n) ? '' : 'hidden'}><b>${line('Sparkles', 'insight')}</b>${tag('take' + [0, 1, 2, 1, 1, 2, 3, 3, 3, 1, 2, 1, 3, 1, 2, 3][n], 'p')}</div></div>
 <div class="thumbstrip">${pics.map((k, j) => `<button data-do="photo" data-param="${j}" aria-label="${j + 1}" aria-pressed="${j === image}"><img loading="lazy" src="${D[k]}" alt=""></button>`).join('')}</div>
 <div class="endline">${action('collect', got ? 'see' : 'collect', got ? 'Check' : 'ImagePlus', 'violet')}${action('analysis', 'analyze', 'Sparkles', 'softbtn')}</div><div class="endline">${action('prevpost', 'back', 'ChevronLeft', 'icon')}${n + 1} / ${postItems.length}${action('nextpost', 'next', 'ChevronRight', 'icon')}</div></div>`
    if (!reader.open) reader.showModal()
    flash($('.readimage img'))
  }
  function shiftImage(d) {
    const count = postItems[activePost][2].length
    readPost(activePost, (imageNumber + d + count) % count)
  }
  function stepPost(d) {
    readPost((activePost + d + postItems.length) % postItems.length)
  }
  listen(social, {
    jump: go,
    less: () => postZoom(sizeMode - 1),
    more: () => postZoom(sizeMode + 1),
    postmode: (n) => {
      if (+n === 2) {
        if (postList().length) readPost(postList()[0])
        else toast('empty')
        return
      }
      postMode = +n
      renderPosts()
      flash(id('postwall'))
    },
    post: (n) => readPost(+n),
  })
  listen(reader, {
    prev: () => shiftImage(-1),
    next: () => shiftImage(1),
    prevpost: () => stepPost(-1),
    nextpost: () => stepPost(1),
    photo: (v) => readPost(activePost, +v),
    close: () => reader.close(),
    bookmark: () => {
      if (bookmarks.has(activePost)) bookmarks.delete(activePost)
      else bookmarks.add(activePost)
      readPost(activePost, imageNumber)
      drawWall()
    },
    analysis: () => {
      const n = activePost
      if (notes.has(n)) notes.delete(n)
      else notes.add(n)
      $('.notes').hidden = !notes.has(n)
      flash($('.notes'))
      $('.readtext').scrollTop = $('.readtext').scrollHeight
    },
    collect: () => {
      const n = activePost
      const items = postItems[n][2].map((k) => addAsset(k, 'Post-' + k, 203))
      if (collected.has(n)) {
        reader.close()
        returnToLib(items[imageNumber])
        search(T('posts'))
        select(items[imageNumber], false, false, true)
        return
      }
      items.forEach((i) => {
        if (!assets[i].tags.includes('posts')) assets[i].tags.push('posts')
      })
      collected.add(n)
      draw(false, true)
      readPost(n, imageNumber)
      $('[data-do=collect] span').textContent = T('collectOk')
      setTimeout(() => {
        if (reader.open && n === activePost) $('[data-do=collect] span').textContent = T('see')
      }, 990)
    },
  })
  reader.onkeydown = (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      shiftImage(e.key === 'ArrowLeft' ? -1 : 1)
    }
  }
  reader.addEventListener('click', (e) => {
    if (e.target === reader) reader.close()
  })
  let currWidth = innerWidth
  window.addEventListener('resize', () => {
    if (currWidth !== innerWidth) {
      drawWall()
      sidebar()
    }
    currWidth = innerWidth
  })
  window.refreshAll = () => {
    sidebar()
    dock()
    pluginList()
    renderAI()
    drawCanvas()
    renderPosts()
    pricing()
  }
  window.refreshAll()

  // 插件开发与本地安装仅演示交互，不执行或加载扩展代码
  const extDialog = id('extension')
  let draftReady = false
  function showExtension(file) {
    const title = file ? 'installFile' : 'workbench'
    extDialog.innerHTML = `<div class="apphead group">${ic(file ? 'Puzzle' : 'Sparkles')}<b>OrcaBox · ${T(title)}</b>${action('close', 'close', 'X', 'icon')}</div>
 <div class="lab">${
   file
     ? `<p>${T('pickFile')}</p>${D.plug
         .map((_, i) => i)
         .slice(13)
         .map(
           (i) =>
             `<button class="model" data-do="local" data-param="${i}" ${installed.has(i) ? 'disabled' : ''}>${iconP(i)}<div>${tag('plug' + i, 'b')}<small>${D.plug[i]}-v${D.pluginMeta[i]}.zip</small></div>${ic(installed.has(i) ? 'Check' : 'ArrowDownToLine')}</button>`,
         )
         .join('')}`
     : `<div class="labprompt">${T('draftP')}</div><div id="draft">${draftReady ? draftHTML() : action('generate', 'draft', 'Sparkles', 'violet')}</div><a href="#/plugin" data-book="plugin">${T('guideP')} ${ic('ArrowUpRight')}</a>`
 }<small>${T('mock')}</small></div>`
    extDialog.showModal()
  }
  function draftHTML() {
    return `<div class="done">${line('CircleCheck', 'draftReady')}</div><div class="files"><details open><summary>${ic('FileText')} manifest.json</summary><pre>${JSON.stringify({ name: T('copyNames'), version: '1.0.0', main: 'index.js' }, null, 2)}</pre></details><details><summary>${ic('FileCode2')} index.js</summary><pre>const names = assets.map(item =&gt; item.name)
await navigator.clipboard.writeText(names.join("\\n"))</pre></details></div>`
  }
  listen($('.plugactions'), { file: () => showExtension(true), lab: () => showExtension(false) })
  listen(extDialog, {
    close: () => extDialog.close(),
    local: (i) => {
      installed.add(+i)
      pfilter = 'ext'
      id('pquery').value = ''
      pluginList(true)
      extDialog.close()
      toast('simInstalled')
    },
    generate: (v, b) => {
      b.disabled = true
      b.innerHTML = ic('RefreshCw') + tag('draft')
      setTimeout(
        () => {
          draftReady = true
          if (id('draft')) {
            id('draft').innerHTML = draftHTML()
            flash(id('draft'))
          }
        },
        reduce.matches ? 10 : 700,
      )
    },
  })
  extDialog.addEventListener('click', (e) => {
    if (e.target === extDialog) extDialog.close()
  })

  // 从抽屉拖入参考图，触摸屏仍可轻点添加
  let draggedKey
  scene.ondragstart = (e) => {
    const preview = e.target.closest('.refthumb')
    if (!preview) return
    draggedKey = preview.dataset.param
    e.dataTransfer.effectAllowed = 'copy'
    e.dataTransfer.setData('text/plain', preview.innerText)
    scene.classList.add('dragging')
  }
  scene.ondragover = (e) => {
    if (draggedKey && e.target.closest('#surface')) {
      e.preventDefault()
      e.dataTransfer.dropEffect = 'copy'
    }
  }
  scene.ondragend = () => {
    draggedKey = undefined
    scene.classList.remove('dragging')
  }
  scene.ondrop = (e) => {
    if (!draggedKey || !e.target.closest('#surface')) return
    e.preventDefault()
    const rect = id('surface').getBoundingClientRect()
    setReference(draggedKey)
    positions[0] = [
      clamp((e.clientX - rect.left) / rect.width),
      clamp((e.clientY - rect.top) / rect.height),
    ]
    paintNodes()
    scene.ondragend()
  }

  // 复用客户端的渐进模糊层与主题参数
  const rootEl = document.documentElement
  rootEl.dataset.platform = document.body.classList.contains('windows') ? 'windows' : 'default'
  // 仅对浮栏覆盖的窄条做分级采样。透明度写入画布像素，避免浏览器忽略背景模糊上的渐变蒙版。
  const barWatchers = new Map()
  let glassLoad
  function loadGlassThumbs() {
    // 只有滚入演示区或滚动帖子后才需要浮栏采样。下载失败沿用原图绘制。
    glassLoad ??= import('./thumbs.js?v=57b76bf55a9a')
      .then(async ({ default: thumbs }) => {
        await Promise.allSettled(
          Object.entries(thumbs).map(async ([key, src]) => {
            const thumb = new Image()
            thumb.src = src
            await thumb.decode()
            glassThumbs.set(key, thumb)
          }),
        )
        for (const img of $$('img[data-grid-key]:not([src])')) {
          const thumb = glassThumbs.get(img.dataset.gridKey)
          if (thumb) img.src = thumb.src
        }
        barWatchers.forEach((watcher) => watcher.invalidate())
      })
      .catch(() => {})
  }
  function glassEdge(bar) {
    const posts = bar.id === 'postbar',
      scroller = id(posts ? 'postwall' : 'wall')
    const glass = document.createElement('div')
    glass.className = 'asset-toolbar-progressive-backdrop'
    glass.setAttribute('aria-hidden', 'true')
    bar.prepend(glass)
    const bands = [
      // 分辨率、模糊半径、开始变清晰的位置、完全透明的位置
      [0.65, 1.8, 0.67, 1],
      [0.32, 5.5, 0.4, 0.85],
      [0.15, 13, 0.08, 0.66],
    ].map(([scale, radius, fade, end]) => {
      const c = document.createElement('canvas')
      c.style.filter = `blur(${radius}px)`
      glass.append(c)
      return { c, ctx: c.getContext('2d'), scale, fade, end }
    })
    const scrim = document.createElement('div')
    scrim.className = 'asset-toolbar-progressive-scrim'
    glass.append(scrim)
    const source = document.createElement('canvas'),
      g = source.getContext('2d', { alpha: false })
    const dpr = 0.54
    let width = 0,
      height = 0,
      items = [],
      invalid = true,
      raf = 0,
      colors,
      origin,
      until,
      active = false
    let idleHandle
    function warm() {
      idleHandle = 0
      if (
        !invalid ||
        !scroller.isConnected ||
        !scroller.offsetWidth ||
        window.reading ||
        document.hidden
      )
        return
      if (posts || progress < 1) return
      measureGlass()
      if (width && height) cache(scroller.scrollTop)
    }
    function invalidate() {
      invalid = true
      queue()
      if (!posts && !idleHandle && window.requestIdleCallback)
        idleHandle = requestIdleCallback(warm)
    }
    function queue() {
      if (!raf) raf = requestAnimationFrame(paint)
    }
    function resize() {
      if (!bar.isConnected || !bar.offsetHeight) return
      const h = bar.offsetHeight + 'px'
      if (bar.parentElement.style.getPropertyValue('--barH') !== h) {
        bar.parentElement.style.setProperty('--barH', h)
        if (!posts) {
          dirty = true
          tick()
        }
      }
      invalidate()
    }
    // 仅当素材或布局有变化时读取尺寸，滚动时复用坐标。
    function measureGlass() {
      invalid = false
      width = glass.clientWidth
      height = glass.clientHeight
      const style = getComputedStyle(bar.parentElement)
      colors = {
        bg: style.getPropertyValue('--chrome'),
        card: style.getPropertyValue('--paper'),
        ink: style.color,
        accent: getComputedStyle(bar).getPropertyValue('--accent'),
      }
      function box(node) {
        let top = 0,
          left = 0
        for (let n = node; n && n !== scroller; n = n.offsetParent) {
          top += n.offsetTop
          left += n.offsetLeft
        }
        return { left, top, width: node.offsetWidth, height: node.offsetHeight }
      }
      items = Array.from(scroller.querySelectorAll(posts ? '.post' : '.tile'), (tile) => {
        const el = tile.querySelector('img,.wave')
        if (!el) return null
        const r = box(el),
          outer = box(tile),
          txt = tile.querySelector(posts ? 'b' : '.filename')
        const wave = el.classList.contains('wave')
        const key = posts ? postItems[+tile.dataset.param][2][0] : assets[+tile.dataset.id].key
        return {
          tile,
          el,
          wave,
          thumb: glassThumbs.get(String(key)),
          x: r.left,
          y: r.top,
          w: r.width,
          h: r.height,
          top: outer.top,
          left: outer.left,
          width: outer.width,
          height: outer.height,
          fit: getComputedStyle(el).objectFit === 'contain',
          label: txt?.querySelector('span')?.textContent || txt?.textContent || '',
          small: txt?.querySelector('small')?.textContent || '',
          waveBG: wave ? getComputedStyle(el).backgroundColor : '',
          waveInk: wave ? getComputedStyle(el.querySelector('svg')).fill : '',
          peaks: wave
            ? Array.from(el.querySelectorAll('rect'), (r) => r.height.baseVal.value / 100)
            : null,
        }
      }).filter(Boolean)
      origin = until = -1
      bands.forEach(({ c, ctx, scale, fade, end }, i) => {
        if (
          c.width === Math.ceil(width * scale) &&
          c.height === Math.ceil(height * scale) &&
          bands[i].grad
        )
          return
        c.width = Math.ceil(width * scale)
        c.height = Math.ceil(height * scale)
        const grad = ctx.createLinearGradient(0, 0, 0, c.height)
        grad.addColorStop(0, 'black')
        grad.addColorStop(fade, 'black')
        grad.addColorStop(fade + (end - fade) * 0.23, 'rgba(0,0,0,.86)')
        grad.addColorStop(fade + (end - fade) * 0.71, 'rgba(0,0,0,.18)')
        grad.addColorStop(end, 'transparent')
        bands[i].grad = grad
      })
    }
    function rounded(x, y, w, h) {
      g.beginPath()
      g.roundRect(x, y, w, h, 8)
    }
    function paintItem(it) {
      const { el, x, y, w, h, top, left, width: tw, height: th } = it
      if (!w || !h || top + th < origin || top > until) return
      g.save()
      rounded(left, top, tw, th)
      g.fillStyle = colors.card
      g.fill()
      if (it.tile.classList.contains('pick')) {
        g.strokeStyle = colors.accent
        g.lineWidth = 3
        g.stroke()
      }
      g.clip()
      if (it.wave) {
        g.fillStyle = it.waveBG
        g.fillRect(x, y, w, h)
        g.fillStyle = it.waveInk
        it.peaks.forEach((p, i) => {
          const b = h * p
          g.fillRect(x + (w * i) / it.peaks.length, y + (h - b) * 0.5, w / 115, b)
        })
      } else if (el.complete && el.naturalWidth) {
        const src = it.thumb?.naturalWidth ? it.thumb : el
        const ratio = (it.fit ? Math.min : Math.max)(w / el.naturalWidth, h / el.naturalHeight)
        const dw = el.naturalWidth * ratio,
          dh = el.naturalHeight * ratio
        g.save()
        g.beginPath()
        g.rect(x, y, w, h)
        g.clip()
        g.drawImage(src, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh)
        g.restore()
      }
      const list = !posts && gallery.classList.contains('aslist')
      g.font = '12px sans-serif'
      g.fillStyle = colors.ink
      g.globalAlpha = 0.77
      g.textAlign = posts || list ? 'left' : 'center'
      const tx = list ? x + w + 12 : posts ? x + 42 : x + w / 2,
        ty = list ? top + 20 : y + h + 15
      g.fillText(it.label, tx, ty, Math.max(w, 100))
      if (it.small) g.fillText(it.small, tx, ty + 16)
      g.restore()
    }
    // 限制缓存高度以避免长列表生成过大纹理。
    function cache(y) {
      // 为普通网格一次缓存缩小后的色彩，超长列表只留附近的部分
      const size = Math.min(3500, Math.max(height + 64, scroller.scrollHeight + 2))
      origin = Math.max(0, Math.floor(y - size * 0.36))
      if (size >= scroller.scrollHeight) origin = 0
      until = origin + size
      const w = Math.ceil(width * dpr),
        h = Math.ceil((until - origin) * dpr)
      if (source.width !== w || source.height !== h) {
        source.width = w
        source.height = h
      }
      g.setTransform(dpr, 0, 0, dpr, 0, -origin * dpr)
      g.fillStyle = colors.bg
      g.fillRect(0, origin - 1, width + 2, until - origin + 3)
      items.forEach(paintItem)
    }
    function paint() {
      raf = 0
      if (!bar.isConnected || window.reading) return
      const y = scroller.scrollTop,
        show = y > 0 && bar.offsetWidth > 0
      if (show !== active) {
        glass.classList.toggle('flowing', show)
        active = show
      }
      if (!show) return
      loadGlassThumbs()
      const alpha = String(Math.min(1, y / 27))
      if (glass.style.getPropertyValue('--fade') !== alpha) glass.style.setProperty('--fade', alpha)
      if (invalid) measureGlass()
      if (!height || !width) return
      if (y < origin || y + height > until) cache(y)
      for (const { ctx, c, grad } of bands) {
        ctx.globalCompositeOperation = 'source-over'
        ctx.drawImage(
          source,
          0,
          (y - origin) * dpr,
          width * dpr,
          height * dpr,
          0,
          0,
          c.width,
          c.height,
        )
        ctx.globalCompositeOperation = 'destination-in'
        ctx.fillStyle = grad
        ctx.fillRect(0, 0, c.width, c.height)
      }
    }
    const ro = new ResizeObserver(resize)
    ro.observe(bar)
    ro.observe(scroller)
    const mo = new MutationObserver((entries) => {
      if (
        entries.some(
          (e) => e.target !== scroller && !(e.target === gallery && e.attributeName === 'style'),
        )
      )
        invalidate()
    })
    mo.observe(scroller, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['class', 'style'],
    })
    mo.observe(rootEl, { attributes: true, attributeFilter: ['data-theme'] })
    scroller.addEventListener('scroll', queue, { passive: true })
    scroller.addEventListener('load', invalidate, true)
    return {
      invalidate,
      queue,
      dispose() {
        if (idleHandle) cancelIdleCallback(idleHandle)
        mo.disconnect()
        ro.disconnect()
        cancelAnimationFrame(raf)
        scroller.removeEventListener('scroll', queue)
        scroller.removeEventListener('load', invalidate, true)
      },
    }
  }
  window.attachBlur = (el) => {
    if (!el) return
    barWatchers.get(el.id)?.dispose()
    barWatchers.set(el.id, glassEdge(el))
  }
  attachBlur(id('glassbar'))
  attachBlur(id('postbar'))
  window.warmGrid = () => barWatchers.get('glassbar')?.invalidate()

  const panel = id('panel')
  function pop(name, html) {
    panel.innerHTML = `<div class="group apphead">${tag(name, 'b')}${action('done', 'close', 'X', 'icon')}</div><div class="panelbody">${html}</div>`
    if (!panel.open) panel.showModal()
    panel.querySelector('[data-do=done]').onclick = () => panel.close()
  }
  for (const modal of [panel, id('findbox')])
    modal.onclick = (e) => {
      if (e.target === modal) modal.close()
    }
  let trail = ['all'],
    step = 0,
    folded = new Set()
  window.trackFilter = () => {
    if (filter !== trail[step]) {
      trail = trail.slice(0, step + 1)
      trail.push(filter)
      step++
    }
    id('older').disabled = step === 0
    id('newer').disabled = step === trail.length - 1
    if (['dup', 'tasks', 'bin'].includes(filter))
      id('empty').textContent = T({ dup: 'noDup', tasks: 'noTasks', bin: 'noBin' }[filter])
  }
  id('older').onclick = () => {
    if (step > 0) search('', trail[--step])
  }
  id('newer').onclick = () => {
    if (step < trail.length - 1) search('', trail[++step])
  }
  const side = id('side')
  window.librarySide = () => {
    const y = side.scrollTop
    const row = (key, icon, act = 'filter', param = key, n = null, cls = '') =>
      `<button class="sideitem ${cls} ${act === 'filter' && filter === param ? 'active' : ''}" data-do="${act}" data-param="${param}" aria-label="${T(key)}" title="${T(key)}">${line(icon, key)}${n !== null ? `<small>${n}${key === 'all' ? ' ' + T('asset') : ''}</small>` : ''}</button>`
    const collapse = (k) =>
      `<button class="fold" data-do="fold" data-param="${k}" aria-label="${T('fold')} ${T(k)}" aria-expanded="${!folded.has(k)}">${ic('ChevronDown')}</button>`
    const sub = (k, body) =>
      `<div class="subrows ${folded.has(k) ? 'off' : ''}" data-row="${k}" ${folded.has(k) ? 'inert' : ''}><div>${body}</div></div>`
    const extra = (icon, k, cmd) => action(cmd, k, icon, 'icon')
    side.innerHTML =
      `<button class="sidehead" data-do="lib" title="${T('activeLibrary')}"><img loading="lazy" src="${D.orca}" alt=""><strong>OrcaBox Studio</strong>${ic('ChevronDown')}</button>` +
      `<div class="parent">${row('all', 'm-layers', 'filter', 'all', assets.length)}${collapse('all')}</div>` +
      sub(
        'all',
        row('star', 'm-heart', 'filter', 'fav') + row('recent', 'm-time') + row('dup', 'm-copy-2'),
      ) +
      row('tags', 'm-tag-2', 'tags') +
      row('web', 'm-bookmark-add', 'doc', 'guide/web') +
      row('tasks', 'm-list-todo') +
      row('bin', 'm-delete-2') +
      row('posts', 'm-gallery-vertical-end', 'go', 'posts', postItems.length) +
      row('collections', 'm-folder-open', 'go', 'features') +
      `<div class="sideCaption">${collapse('roots')}<span>${T('roots')}</span>${extra('m-folder', 'roots', 'sources')}${extra('Plus', 'addfile', 'addfile')}</div>` +
      sub(
        'roots',
        ['image', 'video', 'audio']
          .map((k, i) =>
            row(
              k,
              innerWidth <= 1000
                ? ['Image', 'Film', 'AudioLines'][i]
                : filter === k
                  ? 'm-folder-open'
                  : 'm-folder',
              'filter',
              k,
              assets.filter((a) => a.type === k).length,
              'src',
            ),
          )
          .join(''),
      ) +
      `<div class="sideEnd">${row('addfile', 'Plus', 'addfile')}${extra('m-settings-3', 'settings', 'settings')}</div>`
    side.scrollTop = y
  }
  listen(side, {
    filter: (k) => search('', k),
    go,
    tags: () => {
      changeAI(1)
      go('ai')
    },
    doc: (k) => openDoc(k),
    lib: () =>
      pop(
        'activeLibrary',
        `<div class="group currentLib"><img loading="lazy" src="${D.orca}" width="36" alt=""><b>OrcaBox Studio</b> · ${assets.length} ${T('asset')}${ic('Check')}</div>${bookLink('guide/start', 'startGroup', 'BookOpen')}`,
      ),
    sources: () => openDoc('guide/sources'),
    fold: (k, b) => {
      const n = side.querySelector('[data-row="' + k + '"]'),
        hide = n.classList.toggle('off')
      if (hide) folded.add(k)
      else folded.delete(k)
      n.inert = hide
      b.setAttribute('aria-expanded', !hide)
    },
    settings: () => {
      pop(
        'theme',
        `<div class="toolbarThemes">${themes.map((t) => `<button data-theme="${t}" aria-pressed="${rootEl.dataset.theme === t}"><b class="sample"></b>${T(t)}</button>`).join('')}</div>`,
      )
      $$('.toolbarThemes button').forEach(
        (b) =>
          (b.onclick = () => {
            rootEl.dataset.theme = b.dataset.theme
            logos()
            panel.close()
          }),
      )
    },
    addfile: () => {
      pop(
        'demoAdd',
        `<div class="examplegrid">${refs.map((key) => `<button data-ref="${key}"><img loading="lazy" src="${D[key]}" alt="">${T(key)}</button>`).join('')}</div>`,
      )
      $$('.examplegrid button').forEach(
        (b) =>
          (b.onclick = () => {
            const k = b.dataset.ref
            panel.close()
            const i = addAsset(k, 'Studio-' + k, 25)
            assets[i].tags = ['product']
            returnToLib(i)
            toast('addedSample')
          }),
      )
    },
  })
  trackFilter()
  sidebar()
  // 素材原始宽高决定每个项目的排列，最后一行保留空位
  function layoutGrid() {
    if (gallery.classList.contains('aslist') || !gallery.clientWidth) return
    const columns = (mobile() ? 3 : 4) - size,
      space = mobile() ? 8 : 14
    const w = gallery.clientWidth - 2 * space
    for (let i = 0; i < visible.length; i += columns) {
      const list = visible.slice(i, i + columns),
        ratios = list.map((a) => {
          const [width, height] = D.dimensions[a.key] ?? []
          return clamp(
            width / height || 1.56,
            mobile() ? 0.8 : 0.67,
            mobile() ? 1.41 : 1.86,
          )
        })
      const sum = ratios.reduce((n, v) => n + v, 0) + (columns - list.length) * 1.4
      const ht = Math.floor((w - (columns - 1) * space) / sum)
      list.forEach((a, j) => {
        const el = nodes[a.i]
        el.style.setProperty('--tw', Math.floor(ht * ratios[j]) + 'px')
        el.style.setProperty('--th', ht + 'px')
      })
    }
    dirty = true
    tick()
  }
  let gridRAF
  function queueFit() {
    cancelAnimationFrame(gridRAF)
    gridRAF = requestAnimationFrame(layoutGrid)
  }
  new ResizeObserver(queueFit).observe(wall)
  new MutationObserver(queueFit).observe(gallery, {
    childList: true,
    attributes: true,
    attributeFilter: ['class'],
  })
  gallery.addEventListener('load', queueFit, true)
  id('scaler').addEventListener('input', queueFit)
  window.addEventListener('keydown', (e) => {
    if (['=', '+', '-', '9'].includes(e.key)) queueFit()
  })
  for (let el of [id('plusSize'), id('minusSize')]) el.addEventListener('click', queueFit)
  queueFit()
  // 波纹只在尺寸或主题变化时重新取样，漂移动效交给合成器
  const tide = id('ripples')
  let tideFrame = 0,
    tideKey = ''
  function sizeTide() {
    tideFrame = 0
    if (window.reading || !stage.clientWidth) return
    const k = Math.min(1.35, devicePixelRatio, 2060 / stage.clientWidth)
    const w = stage.clientWidth,
      h = stage.clientHeight,
      color = getComputedStyle(tide).color
    const key = [w, h, k, color].join('/')
    if (key === tideKey) return
    tideKey = key
    tide.width = Math.ceil(w * k)
    tide.height = Math.ceil(h * k)
    const ctx = tide.getContext('2d')
    ctx.setTransform(k, 0, 0, k, 0, 0)
    ctx.lineWidth = 0.88
    ctx.strokeStyle = color
    for (let i = 0; i < 39; i++) {
      const n = i / 38
      ctx.beginPath()
      for (let j = 0; j <= 134; j++) {
        const x = j / 134,
          y =
            0.28 +
            n * 0.53 +
            0.087 * Math.sin(5.6 * x + n * 1.65) +
            0.09 * Math.cos(8 * x + n * 4.6) +
            0.045 * Math.cos(x * 11 + n * 1.7)
        ctx.lineTo(x * w, y * h)
      }
      ctx.globalAlpha = Math.sin(Math.PI * n) * 0.115
      ctx.stroke()
    }
  }
  function startTide() {
    if (!tideFrame) tideFrame = requestAnimationFrame(sizeTide)
  }
  new MutationObserver(startTide).observe(rootEl, {
    attributes: true,
    attributeFilter: ['data-theme'],
  })
  window.addEventListener('resize', startTide)
  startTide()

  // 支持范围的数字与标签均来自同一份数据
  const docsTopics = D.guide
    .slice(3, 13)
    .flatMap((doc) =>
      doc.chunks.map(([id, label]) => ({ label, to: 'guide/' + doc.id + '/' + id })),
    )
  const tagGroups = [
    D.extList.map((label) => ({ label })),
    D.plug.map((_, i) => ({ p: i })),
    docsTopics,
  ]
  const statKeys = ['extCount', 'plugCount', 'topicCount']
  let ranCount = false
  function nameFor(t) {
    return t.p != null ? T('plug' + t.p) : t.label
  }
  function chip(t) {
    return (t.p != null ? iconP(t.p) : t.to ? ic('Layers') : ic('FileText')) + nameFor(t)
  }
  function tagPanel(j) {
    const list = tagGroups[j]
    pop(
      statKeys[j],
      `<div class="filterTags"><label class="field">${ic('Search')}<input type="search" id="filtertags" placeholder="${T('filterTag')}" aria-label="${T('filterTag')}"></label><p>${j === 0 ? T('formatNote') : j === 1 ? T('built') + ' 13 · ' + T('ext') + ' ' + (D.plug.length - 13) : T('guide') + (lang ? ' · ' + T('origLang') : '')}</p></div><div class="tagcloud"></div>`,
    )
    const field = id('filtertags'),
      cloud = $('.tagcloud')
    function paint() {
      const filter = field.value.trim().toLowerCase()
      cloud.innerHTML =
        list
          .map((t, i) => {
            if (!simplify(nameFor(t)).includes(simplify(filter)) && !aliasMatch(t.to, filter))
              return ''
            return j
              ? `<button data-value="${i}">${chip(t)}</button>`
              : `<span>${nameFor(t)}</span>`
          })
          .join('') || tag('nohit')
      if (j === 1) iconsUpdate()
    }
    cloud.onclick = (e) => {
      const b = e.target.closest('button')
      if (!b) return
      const item = list[b.dataset.value]
      if (item.to) openDoc(item.to)
      else {
        panel.close()
        locatePlugin(item.p)
      }
    }
    field.oninput = paint
    paint()
    if (!mobile()) field.focus()
  }
  function locatePlugin(i) {
    expanded = i
    pfilter = installed.has(i) ? 'installed' : 'discover'
    id('pquery').value = ''
    pluginList(true)
    id('pbody').scrollTop = $('.pluginRow.open').offsetTop - 55
    $('.pluginbg').scrollIntoView({
      behavior: reduce.matches ? 'instant' : 'smooth',
      block: 'center',
    })
  }
  const aliasKeys = {
    'ai-review': 'autoTags',
    'ai-canvas': 'canvas',
    'ai-reverse-prompt': 'promptTab',
    'ai-models': 'models',
    'social-posts': 'posts',
    'search-color': 'color',
    'ai-search': 'aiSearch',
    'plugins-center': 'plugins',
    'preview-audio': 'audio',
  }
  const simplify = (s) => s.toLowerCase().replace(/\s+/g, '')
  function aliasMatch(path, input) {
    const k = aliasKeys[path?.split('/')[2]]
    return k && W[k].some((s) => simplify(s).includes(simplify(input)))
  }
  // 每行仅保留相邻两段，下一段接替离开视口的标签
  let streamsActive = false
  const streams = id('streams'),
    tapes = []
  function canRoll() {
    return (
      streamsActive &&
      !document.hidden &&
      !window.reading &&
      !reduce.matches &&
      !streams.matches(':hover')
    )
  }
  function roll() {
    const play = canRoll()
    for (const tape of tapes) {
      if (!tape.motion) {
        if (play) nextTape(tape)
        continue
      }
      if (play) tape.motion.play()
      else tape.motion.pause()
    }
  }
  function nextTape(tape) {
    const { track, items, reverse, speed } = tape
    function segment() {
      const batch = document.createElement('div')
      const list = Array.from({ length: 17 }, () => items[tape.index++ % items.length])
      batch.innerHTML = list.map((t) => `<span>${chip(t)}</span>`).join('')
      return batch
    }
    if (!track.childElementCount) track.append(segment())
    if (reverse) track.prepend(segment())
    else track.append(segment())
    const width = track.firstElementChild.getBoundingClientRect().width
    if (!width) {
      track.replaceChildren()
      return
    }
    const frames = [
      { transform: 'translate3d(0,0,0)' },
      { transform: `translate3d(-${width}px,0,0)` },
    ]
    const a = track.animate(reverse ? frames.reverse() : frames, {
      duration: (1000 * width) / speed,
      easing: 'linear',
      fill: 'forwards',
    })
    tape.motion = a
    a.onfinish = () => {
      if (!track.isConnected || tape.motion !== a) return
      a.cancel()
      ;(reverse ? track.lastElementChild : track.firstElementChild).remove()
      tape.motion = null
      if (canRoll()) nextTape(tape)
    }
  }
  function resetTapes(groups) {
    for (const t of tapes) t.motion?.cancel()
    tapes.length = 0
    streams.replaceChildren()
    groups.forEach((items, i) => {
      const row = document.createElement('div'),
        track = document.createElement('div')
      row.className = 'streamrow'
      row.append(track)
      streams.append(row)
      const tape = { items, track, index: 0, reverse: i === 1, speed: [29, 24, 27][i] }
      tapes.push(tape)
      if (reduce.matches) {
        track.innerHTML = `<div>${items
          .slice(0, 17)
          .map((t) => `<span>${chip(t)}</span>`)
          .join('')}</div>`
      } else if (!window.reading) {
        nextTape(tape)
        tape.motion?.pause()
      }
    })
    roll()
  }
  streams.addEventListener('pointerenter', roll)
  streams.addEventListener('pointerleave', () => requestAnimationFrame(roll))
  document.addEventListener('visibilitychange', roll)
  reduce.addEventListener('change', () => {
    spectrum()
    tick()
  })

  function spectrum() {
    id('facts').innerHTML = tagGroups
      .map(
        (g, i) =>
          `<button aria-label="${T(statKeys[i])} ${g.length}" title="${T('allLabels')}" data-index="${i}"><b>${ranCount || reduce.matches ? g.length : 0}</b><span>${T(statKeys[i])}${ic('ChevronRight')}</span></button>`,
      )
      .join('')
    const priority = 'PSD MOV HEIC SVG MP4 WAV DNG PDF AEP BRAW WEBP PRPROJ LOTTIE'.split(' ')
    const prominent = [
      'ai-search',
      'ai-canvas',
      'social-posts',
      'ai-review',
      'search-color',
      'ai-reverse-prompt',
      'ai-models',
      'preview-audio',
      'plugins-center',
    ]
    const features = [
      ...new Set([
        ...prominent.map((key) => docsTopics.find((t) => t.to.endsWith('/' + key))).filter(Boolean),
        ...docsTopics,
      ]),
    ].map((t) => ({
      ...t,
      label: aliasKeys[t.to.split('/')[2]] ? T(aliasKeys[t.to.split('/')[2]]) : t.label,
    }))
    const groups = [
      [...new Set([...priority.filter((k) => D.extList.includes(k)), ...D.extList])].map(
        (label) => ({ label }),
      ),
      tagGroups[1],
      features,
    ]
    if (lang)
      groups[2] = [
        'posts',
        'tags',
        'search',
        'color',
        'aiSearch',
        'promptTab',
        'canvas',
        'autoTags',
        'collections',
        'web',
        'asr',
        'folders',
        'models',
        'three',
        'preview',
        'board',
        'guideP',
        'local',
      ].map((k) => ({ label: T(k), to: true }))
    resetTapes(groups)
    id('facts').onclick = (e) => {
      const b = e.target.closest('button')
      if (b) tagPanel(+b.dataset.index)
    }
  }
  const countObserver = new IntersectionObserver(
    ([e]) => {
      streamsActive = e.isIntersecting
      roll()
      if (!e.isIntersecting || ranCount) return
      ranCount = true
      const start = performance.now(),
        out = $$('#facts b')
      function stepCount(time) {
        const n = reduce.matches ? 1 : clamp((time - start) / 1230)
        out.forEach(
          (el, i) => (el.textContent = Math.round((1 - (1 - n) ** 3) * tagGroups[i].length)),
        )
        if (n < 1) requestAnimationFrame(stepCount)
      }
      requestAnimationFrame(stepCount)
    },
    { threshold: 0.18 },
  )
  countObserver.observe(id('spectrum'))

  // 独立阅读页共用导航、页脚、外观与搜索。正文和更新内容取自项目内的官网快照。
  const books = ['guide', 'plugin', 'journal', 'versions'],
    bookSymbols = ['BookOpen', 'SquareCode', 'NotebookPen', 'History']
  const directory = id('directory'),
    article = id('readpage'),
    outline = id('outline'),
    handbook = id('handbook'),
    findbox = id('findbox')
  const guideIcons = [
    'LibraryBig',
    'MonitorDown',
    'FolderPlus',
    'LayoutGrid',
    'Search',
    'MonitorPlay',
    'Tags',
    'Folders',
    'Globe',
    'Sparkles',
    'Puzzle',
    'ListChecks',
    'Settings',
    'CircleHelp',
    'History',
  ]
  let route = '',
    book = '',
    key = '',
    entry = '',
    lastHome = 0,
    logKind = 'any',
    logMonth = '',
    logPhrase = '',
    docObserver
  const esc = (t) =>
    String(t ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    )
  const dateText = (date, month = false) =>
    new Intl.DateTimeFormat(L[lang], {
      year: 'numeric',
      month: 'long',
      ...(!month ? { day: 'numeric' } : {}),
      timeZone: 'UTC',
    }).format(new Date(date + (month ? '-01' : '') + 'T12:00:00Z'))
  const changeText = (row) => row.i18n?.[L[lang]] || row.text
  const summaryText = (ver) => ver.summaryI18n?.[L[lang]] || ver.summary
  const releaseLogs = D.changes
    .flatMap((v) =>
      v.groups.flatMap(([kind, items]) =>
        items.filter((e) => e.date).map((e) => ({ ...e, kind, version: v.version })),
      ),
    )
    .sort((a, b) => b.date.localeCompare(a.date))
  // 首次打开或重置筛选时完整展示当前版本，旧记录仍可分页查看。
  const initialLogLimit = Math.max(32, releaseLogs.filter((row) => row.version === D.current).length)
  let logLimit = initialLogLimit
  const months = [...new Set(releaseLogs.map((r) => r.date.slice(0, 7)))]
  function bookLink(path, label, icon = '', cls = '') {
    return `<a class="booklink ${cls}" href="${bookUrl(path)}" data-book="${path}">${icon ? ic(icon) : ''}${tag(label)}</a>`
  }
  function chapterLinks() {
    id('readlinks').innerHTML = books
      .map(
        (b, i) =>
          `<a href="${bookUrl(b)}" data-book="${b}"><i>${ic(bookSymbols[i])}</i><div><h3>${T(b)}${ic('ArrowUpRight')}</h3>${tag(['guideline', 'plugline', 'logline', 'verline'][i], 'p')}</div></a>`,
      )
      .join('')
    id('readnav').innerHTML = books
      .map((b) => bookLink(b, b, '', book === b ? 'active' : ''))
      .join('')
  }
  function footer() {
    let home = (k, d) => action('home', k, '', '', d)
    const sm = (i, title) =>
      `<a href="${D.social[i][0]}" target="_blank" rel="noopener noreferrer">${D.social[i][1] || `<img loading="lazy" class="github" alt="" src="${D.gh}">`}<span>${title}</span>${ic('ArrowUpRight')}</a>`
    id('foot').innerHTML = `<div class="footgrid">
 <div class="footmark"><button data-do="home" data-param="home"><img loading="lazy" data-logo="Micro" alt="OrcaBox"></button>${tag('sub', 'p')}<small>macOS\u3000/\u3000Windows</small></div>
 <div>${tag('modules', 'h3')}${home('tour', 'tour')}${home('plugins', 'ecosystem')}${home('ai', 'ai')}${home('canvas', 'canvas')}${home('posts', 'posts')}</div>
 <div>${tag('docs', 'h3')}${books.map((b) => bookLink(b, b)).join('')}${home('faq', 'faq')}</div>
 <div>${tag('contactTitle', 'h3')}${home('nav.developer', 'developer')}${home('nav.pricing', 'pricing')}${action('wx', 'dev.wechat', 'MessageCircle')}${sm(1, T('afd'))}</div>
 <div>${tag('socials', 'h3')}${sm(0, 'GitHub')}${sm(2, 'X')}${sm(3, 'Bilibili')}${sm(4, T('dev.xhs'))}</div></div>
 <div class="footline"><span>© 2024–2026 OrcaBox\u3000·\u3000GarryKai</span>${bookLink('versions', 'currentVersion', 'History')}<span>v${D.current}</span>${action('top', 'toTop', 'ArrowUp', 'backtop')}</div>`
    logos()
  }
  listen(id('foot'), {
    home: (dest) => go(dest),
    wx: () => copyValue(atob(D.wx)),
    top: () => window.scrollTo({ top: 0, behavior: reduce.matches ? 'instant' : 'smooth' }),
  })
  function openDoc(path, replace = false) {
    if (!path || !books.includes(path.split('/')[0])) return
    if (!originalPage) {
      location.assign(bookUrl(path))
      return
    }
    if (findbox.open || panel.open) {
      if (findbox.open) findbox.close()
      if (panel.open) panel.close()
      requestAnimationFrame(() => openDoc(path, replace))
      return
    }
    const url = bookFiles[path.split('/')[0]] + '#/' + path
    if (location.hash !== '#/' + path) {
      try {
        history[replace ? 'replaceState' : 'pushState']({ path }, '', url)
      } catch {
        location.hash = url
      }
    }
    changePage(path)
  }
  window.openDoc = openDoc
  function changePage(path) {
    if (!path || !books.includes(path.split('/')[0])) {
      window.reading = false
      loadHero()
      syncFilm()
      handbook.hidden = true
      id('homepage').hidden = false
      document.body.classList.remove('reading')
      route = ''
      book = ''
      menu('')
      document.title = 'OrcaBox · ' + T('homeTitle')
      dirty = true
      tick()
      queueFit()
      startTide()
      window.scrollTo({ top: lastHome, behavior: 'instant' })
      return
    }
    if (id('donationDialog').open) id('donationDialog').close()
    if (findbox.open) findbox.close()
    if (panel.open) panel.close()
    if (extDialog.open) extDialog.close()
    menu('')
    window.reading = true
    syncFilm()
    roll()
    document.body.classList.add('reading')
    id('homepage').hidden = true
    handbook.hidden = false
    route = path
    ;[book, key = '', entry = ''] = path.split('/')
    if (book === 'journal') {
      logMonth = months.includes(key) ? key : ''
      logLimit = initialLogLimit
    }
    chapterLinks()
    renderBook()
    window.scrollTo({ top: 0, behavior: 'instant' })
    if (entry) requestAnimationFrame(() => jumpTo(entry, false))
    if (!reduce.matches) article.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 300 })
  }
  window.leaveDocs = (dest) => location.assign('index.html#' + dest)
  function syncHash() {
    if (!originalPage) return
    const path = currentBook()
    if (route !== path) changePage(path)
  }
  window.addEventListener('popstate', syncHash)
  window.addEventListener('hashchange', syncHash)
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-book]')
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    openDoc(a.dataset.book)
  })
  const findButton = () =>
    `<button class="find" data-find>${line('Search', 'searchDoc')}<kbd>${document.body.classList.contains('windows') ? 'Ctrl' : '⌘'} K</kbd></button>`
  function bookFrame(nav, main, toc) {
    const old = directory.scrollTop
    directory.innerHTML = findButton() + `<div class="booktree">${nav}</div>`
    directory.scrollTop = old
    const chosen = directory.querySelector('.selected')
    if (
      chosen &&
      (chosen.offsetTop < directory.scrollTop + 56 ||
        chosen.offsetTop + 36 > directory.scrollTop + directory.offsetHeight)
    )
      directory.scrollTop = chosen.offsetTop - 105
    article.innerHTML =
      `<div class="bread">${action('goHome', 'homeTitle', '')}${ic('ChevronRight')}${T(book)}<button class="mobileIndex" data-do="dir">${line('List', 'chapters')}</button><button class="mobileFind icon" data-find aria-label="${T('searchDoc')}">${ic('Search')}</button></div>` +
      main
    outline.innerHTML =
      toc + `<div class="toHome">${action('goHome', 'skipMain', 'ArrowLeft')}</div>`
  }
  function tocHtml(list) {
    return list.length
      ? `<div class="chaptertitle">${T('onPage')}</div><div class="outlineLinks">${list.map(([s, t]) => `<button data-jump="${s}">${esc(t)}</button>`).join('')}</div>`
      : ''
  }
  function watchToc() {
    docObserver?.disconnect()
    docObserver = new IntersectionObserver(() => highlightToc(), {
      rootMargin: '-100px 0px -59% 0px',
    })
    article.querySelectorAll('[id]').forEach((el) => {
      if (el.matches('h3,h4,section')) docObserver.observe(el)
    })
    requestAnimationFrame(highlightToc)
  }
  function highlightToc() {
    const links = [...outline.querySelectorAll('[data-jump]')]
    if (!links.length) return
    let current =
      links
        .filter(
          (b) =>
            id(b.dataset.jump)?.getBoundingClientRect().top <= Math.max(160, innerHeight * 0.32),
        )
        .pop() || links[0]
    links.forEach((b) => b.classList.toggle('now', b === current))
    if (
      current.offsetTop > outline.clientHeight + outline.scrollTop - 40 ||
      current.offsetTop < outline.scrollTop
    )
      outline.scrollTop = current.offsetTop - 72
  }
  function jumpTo(anchor, smooth = true) {
    const el = id(anchor)
    if (!el || !article.contains(el)) return
    const y = el.getBoundingClientRect().top + scrollY - (innerWidth <= 920 ? 121 : 98)
    window.scrollTo({ top: y, behavior: smooth && !reduce.matches ? 'smooth' : 'instant' })
    if (!reduce.matches)
      el.animate([{ color: 'var(--blue)' }, { color: 'var(--ink)' }], { duration: 1050 })
  }
  function docPage() {
    const all = D[book],
      pos = Math.max(
        0,
        all.findIndex((d) => d.id === key),
      ),
      d = all[pos],
      guide = book === 'guide'
    document.title = d.title + ' · OrcaBox'
    const nav = all
      .map(({ id, title }, n) => {
        let group = guide
          ? { 0: 'startGroup', 4: 'modules', 12: 'reference' }[n]
          : { 0: 'plugin' }[n]
        return (
          (group ? tag(group, 'h3') : '') +
          `<a href="#/${book}/${id}" data-book="${book}/${id}" class="${pos === n ? 'selected' : ''}">${guide ? ic(guideIcons[n]) : `<em>${String(n + 1).padStart(2, '0')}</em>`}<span>${esc(title)}</span></a>`
        )
      })
      .join('')
    const adj = (n, prev) =>
      all[n]
        ? `<a href="#/${book}/${all[n].id}" data-book="${book}/${all[n].id}">${prev ? ic('ArrowLeft') : ''}<span>${esc(all[n].title)}</span>${prev ? '' : ic('ArrowRight')}</a>`
        : '<span></span>'
    const body = `<h1>${esc(d.title)}</h1>${lang ? tag('origLang', 'small') : ''}${guide ? '' : '<a class="guideSource" href="plugin-development.md" download>' + line('Download', 'pluginMarkdown') + '</a>'}<div class="prose">${d.html}</div><div class="adjacent">${adj(pos - 1, true)}${adj(pos + 1, false)}</div>`
    const toc =
      tocHtml(d.chunks.filter((c) => c[2] === 'H3')) +
      `<div class="related">${guide ? bookLink('plugin', 'guideP', 'SquareCode') : bookLink('guide/plugins', 'plugins', 'Puzzle')}${bookLink('versions', 'versions', 'History')}</div>`
    bookFrame(nav, body, toc)
    article.querySelectorAll('.doc-shot').forEach((el) => {
      const b = document.createElement('button')
      b.className = 'illustration'
      b.title = T('detail')
      el.before(b)
      b.append(el)
      const ratio = Number(el.getAttribute('width')) / Number(el.getAttribute('height'))
      if (ratio) {
        el.style.aspectRatio = String(ratio)
        el.style.width = 'min(100%,' + 68 * ratio + 'svh,' + el.getAttribute('width') + 'px)'
      }
      el.src = D[el.dataset.img]
      b.insertAdjacentHTML('beforeend', ic('ZoomIn'))
      b.onclick = () => showImage(el.dataset.img)
    })
    const lead = article.querySelector('.lead'),
      image = article.querySelector('.illustration')
    if (lead && image && pos === 0) {
      const note = image.nextElementSibling
      lead.after(image)
      if (note?.matches('.caption')) image.after(note)
    }
    for (const a of article.querySelectorAll('.prose a')) {
      const href = a.getAttribute('href')
      if (href === 'index.html#model-preview') a.textContent = T('three') + ' · ' + T('tour')
      if (href === 'index.html#download') {
        a.onclick = (e) => {
          e.preventDefault()
          go('download')
        }
        continue
      }
      let path = { 'plugin-development.html': 'plugin', 'releases.html': 'versions' }[href]
      if (href.startsWith('#')) {
        const part = href.slice(1),
          dest = D.guide.find((d) => d.chunks.some((h) => h[0] === part))
        if (dest) path = 'guide/' + dest.id + '/' + part
      }
      if (path) {
        a.dataset.book = path
        a.href = bookUrl(path)
      }
    }
    article.querySelectorAll('pre').forEach((el) => {
      const shell = document.createElement('div')
      shell.className = 'snippet'
      el.before(shell)
      const code = el.textContent,
        language = el.querySelector('code')?.className?.replace('language-', '') || ''
      shell.innerHTML = `<div>${ic('TerminalSquare')} ${esc(language)} ${action('copy', 'copyText', 'Copy')}</div>`
      shell.append(el)
      shell.querySelector('button').onclick = () => copyValue(code)
    })
    for (let el of article.querySelectorAll('table')) {
      const wrap = document.createElement('div')
      wrap.className = 'overflowTable'
      el.before(wrap)
      wrap.append(el)
    }
    watchToc()
  }
  function versionPage() {
    const items = D.changes,
      d = items.find((v) => v.version === key) || items[0]
    document.title = 'OrcaBox ' + d.version + ' · ' + T('versions')
    const menu =
      tag('historyTitle', 'h3') +
      items
        .map(
          (v) =>
            `<a href="releases.html#/versions/${v.version}" data-book="versions/${v.version}" class="${v.version === d.version ? 'selected' : ''}">v${v.version}<small>${v.date.slice(5)}</small></a>`,
        )
        .join('')
    const labels = d.groups.map(([g, rows]) => ['change-' + g, T(g) + '\u3000' + rows.length])
    const body = `<div class="versionHero"><img loading="lazy" src="${D[9]}" alt=""><div><small>${d.version === D.current ? T('latest') + ' · ' : ''}${dateText(d.date)}</small><h1>v${d.version}</h1></div></div>
 <p class="verLead">${esc(summaryText(d))}</p>
 <div class="releaseActions">${d.links?.cnbRelease ? `<a class="btn small" href="${esc(d.links.cnbRelease)}" target="_blank" rel="noopener">${ic('Download')} CNB</a>` : ''}${d.url ? `<a class="btn small" target="_blank" rel="noopener" href="${esc(d.url)}">${line('ArrowUpRight', 'openRelease')}</a>` : ''}${bookLink('journal', 'journal', 'NotebookPen')}</div>${lang && !d.summaryI18n?.[L[lang]] ? tag('origLang', 'small') : ''}
 ${d.groups.map(([g, rows]) => `<section id="change-${g}" class="changes"><h3><i class="pin ${g}"></i>${T(g)}<small>${rows.length}</small></h3><ul>${rows.map((r) => `<li>${esc(changeText(r))}</li>`).join('')}</ul></section>`).join('')}`
    bookFrame(
      menu,
      body,
      tocHtml(labels) + `<div class="related">${bookLink('guide', 'guide', 'BookOpen')}</div>`,
    )
    watchToc()
  }
  function journalPage() {
    document.title = T('journal') + ' · OrcaBox'
    const tree =
      tag('months', 'h3') +
      ['', ...months]
        .map(
          (m) =>
            `<a class="${logMonth === m ? 'selected' : ''}" href="releases.html#/journal/${m}" data-book="journal/${m}">${ic('CalendarDays')}<span>${m ? dateText(m, true) : T('allDates')}</span><small>${releaseLogs.filter((r) => r.date.startsWith(m)).length}</small></a>`,
        )
        .join('')
    const body = `<h1>${T('journal')}</h1>${tag('logsD', 'p')}<div class="logFilters"><div id="category"></div><label>${ic('Search')}<input type="search" aria-label="${T('byWord')}" placeholder="${T('byWord')}" id="logQuery"></label></div><div id="entries"></div>`
    bookFrame(
      tree,
      body,
      `<div class="chaptertitle">${T('latest')}</div>${D.changes
        .slice(0, 4)
        .map(
          (v) =>
            `<a class="smallVersion" href="releases.html#/versions/${v.version}" data-book="versions/${v.version}">v${v.version}${ic('ArrowUpRight')}</a>`,
        )
        .join('')}<div class="related">${bookLink('versions', 'historyTitle', 'History')}</div>`,
    )
    id('logQuery').value = logPhrase
    id('logQuery').oninput = (e) => {
      logPhrase = e.target.value
      logLimit = initialLogLimit
      showEntries()
    }
    showEntries()
  }
  function showEntries() {
    const list = releaseLogs.filter(
      (r) =>
        (logKind === 'any' || r.kind === logKind) &&
        r.date.startsWith(logMonth) &&
        [changeText(r), r.text, r.date, r.version]
          .join(' ')
          .toLowerCase()
          .includes(logPhrase.trim().toLowerCase()),
    )
    id('category').innerHTML = ['any', 'features', 'improvements', 'fixes', 'engineering']
      .map(
        (k) =>
          `<button data-do="showKind" data-param="${k}" aria-pressed="${k === logKind}">${T(k)}</button>`,
      )
      .join('')
    let daily = new Map()
    list.slice(0, logLimit).forEach((row) => {
      if (!daily.has(row.date)) daily.set(row.date, [])
      daily.get(row.date).push(row)
    })
    id('entries').innerHTML =
      ([...daily]
        .map(
          ([d, rows]) =>
            `<section class="diary"><h3>${dateText(d)}</h3>${rows.map((r) => `<div><span class="topic ${r.kind}">${T(r.kind)}</span><p>${esc(changeText(r))}</p><a href="releases.html#/versions/${r.version}" data-book="versions/${r.version}">v${r.version}${ic('ArrowUpRight')}</a></div>`).join('')}</section>`,
        )
        .join('') || `<p class="nothing">${T('nohit')}</p>`) +
      (list.length > logLimit ? action('showMore', 'moreLog', 'ChevronDown', 'softbtn') : '')
  }
  function renderBook() {
    if (!window.reading) return
    docObserver?.disconnect()
    handbook.dataset.area = book
    if (book === 'versions') versionPage()
    else if (book === 'journal') journalPage()
    else docPage()
  }
  listen(handbook, {
    goHome: () => go('home'),
    dir: () => {
      pop('chapters', directory.querySelector('.booktree').outerHTML)
      $('.panelbody .selected')?.scrollIntoView({ block: 'center' })
    },
    showKind: (k) => {
      logKind = k
      logLimit = initialLogLimit
      showEntries()
      flash(id('entries'))
    },
    showMore: () => {
      logLimit += 36
      showEntries()
    },
  })
  handbook.addEventListener('click', (e) => {
    const jump = e.target.closest('[data-jump]')
    if (jump) jumpTo(jump.dataset.jump)
  })
  let searchable
  function prepareSearch() {
    return ['guide', 'plugin'].flatMap((b) =>
      D[b].flatMap((d) => {
        const temp = document.createElement('div')
        temp.innerHTML = d.html
        const out = [{ b, title: d.title, path: b + '/' + d.id, body: '' }]
        for (const node of temp.children) {
          if (node.id)
            out.push({ b, title: node.textContent, path: b + '/' + d.id + '/' + node.id, body: '' })
          else out.at(-1).body += node.textContent.trim() + ' '
        }
        return out
      }),
    )
  }
  async function searchDocs() {
    if (!originalPage) {
      try {
        await loadLibrary()
      } catch {
        location.assign('docs.html')
        return
      }
    }
    searchable ??= prepareSearch()
    findbox.innerHTML = `<div class="findField">${ic('Search')}<input type="search" id="lookup" placeholder="${T('searchDoc')}" aria-label="${T('searchDoc')}" autocomplete="off">${action('done', 'close', 'X', 'icon')}</div><div id="results"></div>`
    const lookup = id('lookup'),
      results = id('results')
    function render() {
      const input = lookup.value.trim().toLowerCase()
      const docs = input
        ? searchable.concat(
            D.changes.map((d) => ({
              b: 'versions',
              title: 'v' + d.version,
              path: 'versions/' + d.version,
              body: [summaryText(d), d.date, ...d.groups.flatMap((g) => g[1].map(changeText))].join(
                ' ',
              ),
            })),
          )
        : []
      let rows = docs.filter(
        (x) =>
          simplify(x.title).includes(simplify(input)) ||
          simplify(x.body).includes(simplify(input)) ||
          aliasMatch(x.path, input),
      )
      if (!input) rows = books.map((b) => ({ b, title: T(b), path: b, body: '' }))
      else
        rows.sort(
          (a, b) =>
            Number(!!aliasMatch(b.path, input)) * 2 -
            Number(!!aliasMatch(a.path, input)) * 2 +
            Number(simplify(b.title).includes(simplify(input))) -
            Number(simplify(a.title).includes(simplify(input))),
        )
      results.innerHTML =
        rows
          .slice(0, 60)
          .map(({ title, b, path, body }) => {
            const i = Math.max(0, body.toLowerCase().indexOf(input) - 19)
            return `<a href="${bookUrl(path)}" data-book="${path}">${ic(bookSymbols[books.indexOf(b)])}<div><strong>${esc(title)}</strong>${body ? `<p>${i ? '…' : ''}${esc(body.slice(i, i + 78))}</p>` : ''}</div><small>${T(b)}</small></a>`
          })
          .join('') || `<p class="nothing">${T('nohit')}</p>`
    }
    lookup.oninput = render
    findbox.onkeydown = (e) => {
      if (e.isComposing) return
      const links = $$('#results a')
      if (e.key === 'Enter' && e.target === lookup) {
        e.preventDefault()
        links[0]?.click()
      }
      if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
        e.preventDefault()
        const next = links.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : -1)
        ;(next < 0 ? lookup : links[next])?.focus()
      }
    }
    findbox.querySelector('button').onclick = () => findbox.close()
    render()
    findbox.showModal()
    lookup.focus()
  }
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-find]')) searchDocs()
  })
  document.addEventListener('keydown', (e) => {
    if (
      (e.metaKey || e.ctrlKey) &&
      e.key.toLowerCase() === 'k' &&
      !e.isComposing &&
      !$('dialog:modal')
    ) {
      e.preventDefault()
      searchDocs()
    }
  })
  document.addEventListener(
    'wheel',
    (e) => {
      const node = e.target.closest('.prose pre,.overflowTable,#readnav')
      if (!node || e.ctrlKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return
      let start = node.scrollLeft
      node.scrollLeft += e.deltaY
      if (node.scrollLeft !== start) e.preventDefault()
    },
    { passive: false },
  )
  window.renderSite = () => {
    $('.hero h1').setAttribute('aria-label', T('a') + T('b') + T('c'))
    chapterLinks()
    footer()
    spectrum()
    renderBook()
    queueFit()
  }
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
  window.renderSite()
  if (originalPage) changePage(currentBook())
  else {
    const visitAnchor = () => {
      const key = location.hash.slice(1)
      if (key === 'model-preview') {
        $('[data-feature="three"]').click()
        const view = id(key)
        const section = id('features')
        // The whole section slides up on entry. Measure the gap independently of that transform.
        const gap = view.getBoundingClientRect().top - section.getBoundingClientRect().top
        const top = Math.max(80, Math.min(innerHeight - view.offsetHeight - 16, gap + 12))
        window.scrollTo({ top: section.offsetTop + gap - top, behavior: 'instant' })
        return
      }
      if (key.startsWith('/') && books.includes(key.slice(1).split('/')[0])) {
        location.replace(bookUrl(key.slice(1)))
        return
      }
      const target =
        {
          showcase: 'features',
          plugins: 'ecosystem',
          extension: 'extension-download',
          updates: 'resources',
          about: 'developer',
          intro: 'landing',
        }[key] || key
      if (target === 'tour') {
        go('tour')
        return
      }
      if (target === 'home') {
        window.scrollTo({ top: 0, behavior: 'instant' })
        return
      }
      if (target && id(target)) id(target).scrollIntoView({ behavior: 'instant' })
    }
    requestAnimationFrame(visitAnchor)
    window.addEventListener('hashchange', visitAnchor)
  }

  // 赞助二维码沿用旧官网原文件，点击后才加载到弹窗
  const donate = id('donationDialog'),
    coffee = id('donationTrigger')
  function renderDonation(large = '') {
    const methods = ['alipay', 'wechat']
    donate.innerHTML = `<div class="coffeeSheet ${large ? 'zoomed' : ''}">
  <button class="icon closeCoffee" data-close type="button" autofocus aria-label="${T('close')}">${ic('X')}</button>
  <div class="coffeeHead">
   <div class="coffeeEmblem">${D.coffee}</div>
   <h2 id="donationTitle">${T('donation.title')}</h2><p id="donationDesc">${T('donation.desc')}</p>
  </div>
  <div class="payMethods">
  ${methods
    .filter((k) => !large || k === large)
    .map(
      (
        k,
      ) => `<button class="payCode pay-${k}" type="button" data-pay="${k}" aria-pressed="${!!large}" title="${T(large ? 'donateBoth' : 'donateEnlarge')}">
    <b>${line(k === 'alipay' ? 'm-alipay' : 'm-wechat-pay', 'donation.' + k)}</b>
    <span><img loading="lazy" src="${D['qr-' + k]}" alt="${T('donation.' + k + 'Alt')}" decoding="async"></span>
  </button>`,
    )
    .join('')}
  </div>
  ${large ? `<button class="bothCodes" data-both type="button">${line('ArrowLeft', 'donateBoth')}</button>` : `<div class="thanksCode">${line('Heart', 'donation.thanks')}<span>·</span>${T('donateEnlarge')}</div>`}
 </div>`
    donate.scrollTop = 0
  }
  let sponsorFrom = coffee
  coffee.onclick = () => openSponsor(coffee)
  function openSponsor(trigger) {
    sponsorFrom = trigger
    menu('')
    renderDonation()
    donate.showModal()
    coffee.setAttribute('aria-expanded', 'true')
  }
  donate.addEventListener('close', () => {
    coffee.setAttribute('aria-expanded', 'false')
    if (!document.querySelector('dialog:modal')) sponsorFrom.focus({ preventScroll: true })
  })
  donate.addEventListener('click', (e) => {
    const choice = e.target.closest('[data-pay]')
    if (e.target === donate || e.target.closest('[data-close]')) {
      donate.close()
      return
    }
    if (!choice && !e.target.closest('[data-both]')) return
    const method =
      donate.querySelector('.payCode[aria-pressed=true]')?.dataset.pay || choice?.dataset.pay
    const large = !!donate.querySelector('.zoomed')
    renderDonation(large ? '' : method)
    donate.querySelector(`[data-pay="${method}"]`)?.focus({ preventScroll: true })
  })
}
