import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { D, W } from './assets/site/data.js'
import thumbs from './assets/site/thumbs.js'

const read = (file) => readFileSync(new URL(file, import.meta.url), 'utf8')
const home = read('index.html')
const main = read('assets/site/main.js')

test('首页不等待外部样式表，预加载原图与页面实际使用的地址去重后完全一致', () => {
  execFileSync(process.execPath, [
    fileURLToPath(new URL('../scripts/sync-website-assets.mjs', import.meta.url)),
    '--check',
  ])
  const head = home.split('</head>')[0]
  assert.doesNotMatch(head, /rel="stylesheet"/)
  assert.match(head, /<style id="site-css">[^<]*\.stage/)
  assert.doesNotMatch(head, /url\(['"]?media\//)
  const links = [...head.matchAll(/rel="preload" as="image" href="([^"]+)"/g)].map((m) => m[1])
  const hero = home.split('id="flock">')[1].split('id="station"')[0]
  const urls = [...hero.matchAll(/data-preview="(\w+)"/g)].map((m) => D[m[1]])
  assert.deepEqual(links, [...new Set(urls)])
  assert.doesNotMatch(head, /movie\d\.mp4|product-.*?-3d\.png/)
})

test('工作流中的 3D 预览使用新版正式界面原图并保持截图比例', async () => {
  assert.equal(D.three, 'assets/product-1.5.21-3d.png')
  const file = fileURLToPath(new URL(D.three, import.meta.url))
  const { width, height } = await sharp(file).metadata()
  assert.equal(width / height, 1.55)
  assert.equal(D.sizes.three, Math.round(readFileSync(file).length / 1024))
})

test('脚本未就绪时，首屏已有八张素材卡片、预览图和可用的下载链接', () => {
  const landing = home.split('id="flock">')[1].split('id="station"')[0]
  assert.equal(landing.match(/class="loose"/g)?.length, 8)
  assert.equal(landing.match(/class="wave"/g)?.length, 1)
  const images = [...landing.matchAll(/data-preview="(\w+)" src="data:image\/webp;base64,([^"]+)"/g)]
  assert.deepEqual(images.map(([, key]) => key), ['20', '14', '19', '23', '30', 'v1', '12', '14', '9', '20'])
  assert.ok(landing.includes(`placeholder="${W.query[0]}"`))
  assert.match(home, /href="#download" data-go="download"/)
  assert.doesNotMatch(landing, /src="[^"]+\.(jpg|mp4)"/)
})

test('首屏与按需加载的缩略图覆盖原图，预排版尺寸与文件一致', async () => {
  const previews = new Map(Object.entries(thumbs))
  for (const [, key, src] of home.matchAll(/data-preview="(\w+)" src="([^"]+)"/g)) {
    assert.ok(!(key in thumbs), `重复下载首屏预览图 ${key}`)
    previews.set(key, src)
  }
  assert.deepEqual([...previews.keys()].sort(), Object.keys(D.dimensions).sort())
  for (const [key, src] of previews) {
    const original = await sharp(fileURLToPath(new URL(D[key], import.meta.url))).metadata()
    assert.deepEqual(D.dimensions[key], [original.width, original.height], key)
    const small = await sharp(Buffer.from(src.split(',')[1], 'base64')).metadata()
    assert.equal(small.format, 'webp')
    assert.ok(Math.abs(small.width - original.width * small.height / original.height) < 2, key)
  }
})

test('首页和阅读页预加载相同版本，初始请求不包含浮栏缩略图库', () => {
  const data = main.match(/['"]\.\/(data\.js\?v=[\w-]+)['"]/)[1]
  const entry = home.match(/src="(assets\/site\/main\.js\?v=[\w-]+)"/)[1]
  for (const file of ['index.html', 'docs.html', 'releases.html', 'plugin-development.html']) {
    const html = read(file)
    assert.ok(html.includes(`href="assets/site/${data}"`), file)
    assert.ok(html.includes(`src="${entry}"`), file)
    assert.doesNotMatch(html, /thumbs\.js/)
  }
  assert.doesNotMatch(read('assets/site/data.js'), /data:image\/webp;base64/)
})
