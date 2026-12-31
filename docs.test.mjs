import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { resolve } from 'node:path'
import { getPlanPrices, W } from './assets/site/data.js'

const root = resolve(import.meta.dirname, '..')
const read = (file) => readFileSync(resolve(root, file), 'utf8')
const docs = read('website/docs.html')
const home = read('website/index.html')
const releases = read('website/releases.html')

test('官网三档价格和开发伙伴说明随页面语言使用同一币种', () => {
  const usd = { free: 'US$0', list: 'US$10.47', dev: 'US$13.18', pro: 'US$28.15' }
  const expected = {
    zh: { free: '¥0', list: '¥69.9', dev: '¥88', pro: '¥188' },
    ja: { free: '¥0', list: '¥1,695', dev: '¥2,134', pro: '¥4,559' },
    ko: { free: '₩0', list: '₩13,969', dev: '₩17,586', pro: '₩37,570' },
  }
  for (const [i, language] of ['zh', 'en', 'ja', 'ko', 'ru', 'es', 'fr', 'de'].entries()) {
    assert.deepEqual(getPlanPrices(language), expected[language] ?? usd, language)
    const description = W['pricing.dev.desc'][i]
    assert.match(description, /\{price\}/)
    assert.doesNotMatch(description, /[¥₩$\d]|人民元/)
  }
  const pricing = home.split('id="prices"')[1].split('</section>')[0]
  for (const amount of Object.values(expected.zh)) assert.ok(pricing.includes(`>${amount}<`))
})

test('the public guide has navigable, unique sections and substantive modules', () => {
  const sectionIds = [...docs.matchAll(/<section class="doc-section" id="([^"]+)"/g)].map((match) => match[1])
  const sidebar = docs.match(/<nav class="sidebar"[\s\S]*?<\/nav>/)?.[0] ?? ''
  const sidebarIds = [...sidebar.matchAll(/<a href="#([^"]+)"/g)].map((match) => match[1])
  const subsectionIds = [...docs.matchAll(/<h3 id="([^"]+)">([^<]+)<\/h3>/g)].map((match) => match[1])
  assert.equal(sectionIds.length, 15)
  assert.deepEqual(sidebarIds, sectionIds)
  assert.equal(new Set([...sectionIds, ...subsectionIds]).size, sectionIds.length + subsectionIds.length)
  for (const id of sectionIds) {
    const section = docs.split(`<section class="doc-section" id="${id}"`)[1]?.split('</section>')[0]
    assert.ok(section?.includes('<h2>') && section.length > 220, `${id} needs usage guidance`)
    if (id !== 'faq') assert.ok((section.match(/<h3 id="/g) ?? []).length >= 2, `${id} needs named subsections`)
  }
  assert.match(docs, /parentLink\.after|previousLink\.after\(link\)/)
  assert.match(docs, /const targets = sections\.flatMap/)
  assert.match(docs, /id: heading\.id, title: chapter/)
})

test('the homepage, release page, deployment and crawler all link to the guide', () => {
  assert.match(home, /href="docs\.html" data-i18n="nav\.docs"/)
  assert.match(home, /href="docs\.html" data-i18n="footer\.r1"/)
  assert.match(releases, /id="nav-docs" href="docs\.html"/)
  assert.match(read('website/Dockerfile.feedback'), /COPY website\/docs\.html \.\/docs\.html/)
  assert.match(read('website/sitemap.xml'), /https:\/\/orcabox\.app\/docs\.html/)
  assert.match(read('website/robots.txt'), /Allow: \/docs\.html/)
})

test('the plugin developer guide is linked, deployed, and indexed', () => {
  const pluginGuide = read('website/plugin-development.html')
  const pluginMarkdown = read('website/plugin-development.md')
  const deployment = read('website/Dockerfile.feedback')
  const syncScript = read('scripts/sync-release-repositories.mjs')
  assert.match(docs, /href="plugin-development\.html">插件开发指南/)
  assert.match(pluginGuide, /href="plugin-development\.md" download/)
  assert.match(pluginGuide, /公开 API v1 暂不支持第三方插件创建独立窗口/)
  assert.match(pluginMarkdown, /独立面板与宿主接入边界/)
  assert.match(deployment, /COPY website\/plugin-development\.html/)
  assert.match(deployment, /COPY website\/plugin-development\.md/)
  assert.match(syncScript, /'plugin-development\.html'/)
  assert.match(syncScript, /'plugin-development\.md'/)
  assert.match(read('website/sitemap.xml'), /https:\/\/orcabox\.app\/plugin-development\.html/)
  assert.match(read('website/robots.txt'), /Allow: \/plugin-development\.html/)
})

test('release documentation verifies feature guide updates', () => {
  const script = read('scripts/release-docs.mjs')
  assert.match(script, /groups\.features\.length && !changedFiles\.includes\('website\/docs\.html'\)/)
})

test('guide screenshots keep intrinsic dimensions and are not cropped', () => {
  const images = [...docs.matchAll(/<img class="doc-shot"[^>]+>/g)].map((match) => match[0])
  assert.equal(images.length, 9)
  for (const image of images) {
    assert.match(image, /width="\d+" height="\d+"/)
    assert.doesNotMatch(image, /srcset=|style=/)
    const source = image.match(/src="([^"]+)"/)?.[1]
    assert.ok(source && existsSync(resolve(root, 'website', source)), `${source} must be deployed`)
  }
  assert.match(docs, /\.doc-shot \{[^}]*height: auto; object-fit: contain;/)
})

test('the guide covers shipped tools and keeps hidden FX features out', () => {
  assert.doesNotMatch(docs, /FX 特效库|plugins-creative|画布等可能调用/)
  assert.match(docs, /智能抠图.*透明 PNG 副本.*替换/)
  assert.match(docs, /id="ai-canvas"/)
  assert.match(docs, /思维导图/)
  assert.match(docs, /DaVinci Resolve 工作流/)
})

test('the public site and share previews use the configured Pages domain', () => {
  const domain = read('website/CNAME').trim()
  assert.equal(domain, 'orcabox.app')
  assert.match(read('scripts/sync-release-repositories.mjs'), /'CNAME'/)
  const base = `https://${domain}/`
  const sitemap = read('website/sitemap.xml')
  assert.ok(read('website/robots.txt').includes('Sitemap: ' + base + 'sitemap.xml'))
  for (const file of ['', 'docs.html', 'plugin-development.html', 'releases.html']) {
    const source = read('website/' + (file || 'index.html'))
    const url = base + file
    assert.ok(sitemap.includes('<loc>' + url + '</loc>'), url)
    assert.ok(source.includes('<link rel="canonical" href="' + url + '">'), url)
    assert.ok(source.includes('<meta property="og:url" content="' + url + '">'), url)
    assert.ok(source.includes('<meta property="og:image" content="' + base + 'assets/og-image.jpg">'))
  }
  for (const locale of ['zh-CN', 'en', 'ja', 'ko', 'ru', 'es', 'fr', 'de']) {
    const href = base + (locale === 'zh-CN' ? '' : '?lang=' + locale)
    const alternate = 'hreflang="' + locale + '" href="' + href + '"'
    assert.ok(home.includes(alternate) && sitemap.includes(alternate), locale)
  }
  assert.ok(existsSync(resolve(root, 'website/assets/og-image.jpg')))
})

test('1.5.22 的版本详情与开发日志保留各模块更新、日期和八种语言', () => {
  const { releases } = JSON.parse(read('website/releases.json'))
  const version = releases.find((release) => release.version === '1.5.22')
  const languages = ['de', 'en', 'es', 'fr', 'ja', 'ko', 'ru']
  const { features, improvements, fixes } = version.categories
  const rows = [...features, ...improvements, ...fixes]
  assert.deepEqual(Object.keys(version.summaryI18n).sort(), languages)
  for (const row of rows) {
    assert.match(row.date, /^2026-12-(26|27|28|29|30|31)$/)
    assert.deepEqual(Object.keys(row.i18n).sort(), languages)
    assert.ok([row.text, ...Object.values(row.i18n)].every((value) => value.trim()))
    assert.equal(new Set([row.text, ...Object.values(row.i18n)]).size, 8)
  }
  const content = (list) => list.map((row) => row.text).join('\n')
  for (const topic of ['扫码共享', '智能抠图', '备份', '思维导图', '局域网协作', '智能文件夹', '3D', 'PDF']) {
    assert.ok(content(features).includes(topic), topic)
  }
  assert.match(content(improvements), /字体/)
  assert.match(content(fixes), /GIF/)
  for (const id of ['canvas-collaboration', 'canvas-projects', 'smart-cutout-workbench', 'browse-floating-info']) {
    assert.ok(docs.includes('id="' + id + '"'), id)
  }
})
