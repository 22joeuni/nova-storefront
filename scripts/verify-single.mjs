import puppeteer from 'puppeteer-core'

const file = 'file:///downloads/nova-storefront.html'
const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'],
})
const page = await browser.newPage()
const errors = []
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
page.on('pageerror', (e) => errors.push(String(e)))
await page.setViewport({ width: 1440, height: 900 })
await page.goto(file, { waitUntil: 'networkidle0' })
await new Promise((r) => setTimeout(r, 1200))
const home = await page.evaluate(() => ({
  title: document.title,
  h1: document.querySelector('h1')?.textContent?.trim(),
  images: document.images.length,
  broken: [...document.images].filter((i) => i.complete && i.naturalWidth === 0).length,
  hash: location.hash,
}))
console.log('home:', JSON.stringify(home))
await page.evaluate(() => {
  const link = [...document.querySelectorAll('a')].find((a) => a.getAttribute('href')?.includes('/collection'))
  link?.click()
})
await new Promise((r) => setTimeout(r, 1200))
const collection = await page.evaluate(() => ({
  hash: location.hash,
  h1: document.querySelector('h1')?.textContent?.trim(),
  cards: document.querySelectorAll('article').length,
  broken: [...document.images].filter((i) => i.complete && i.naturalWidth === 0).length,
}))
console.log('collection:', JSON.stringify(collection))
await page.goto(`${file}#/product/alto-wool-coat`, { waitUntil: 'networkidle0' })
await new Promise((r) => setTimeout(r, 900))
const pdp = await page.evaluate(() => ({
  h1: document.querySelector('h1')?.textContent?.trim(),
  broken: [...document.images].filter((i) => i.complete && i.naturalWidth === 0).length,
}))
console.log('product:', JSON.stringify(pdp))
await page.evaluate(() => {
  const size = [...document.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'M')
  size?.click()
  const add = [...document.querySelectorAll('button')].find((b) => b.textContent?.includes('Add to bag'))
  add?.click()
})
await new Promise((r) => setTimeout(r, 600))
await page.goto(`${file}#/cart`, { waitUntil: 'networkidle0' })
await new Promise((r) => setTimeout(r, 800))
const cart = await page.evaluate(() => ({
  h1: document.querySelector('h1')?.textContent?.trim(),
  lines: document.querySelectorAll('li').length,
  hasTotal: document.body.innerText.includes('$480'),
}))
console.log('cart:', JSON.stringify(cart))
await page.screenshot({ path: '/tmp/review/single-file-check.png' })
console.log('console errors:', errors.length ? errors.slice(0, 5) : 'none')
await browser.close()
