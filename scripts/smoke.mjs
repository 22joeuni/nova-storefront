import puppeteer from 'puppeteer-core'

const BASE = process.env.BASE ?? 'http://127.0.0.1:4173'
const results = []
const check = (name, pass, detail = '') => {
  results.push({ name, pass, detail })
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`)
}

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'],
})
const page = await browser.newPage()
await page.setViewport({ width: 1280, height: 900 })

const text = async (selector) => page.$eval(selector, (el) => el.textContent?.trim() ?? '')
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

// 1. Product page -> choose size -> add to bag
await page.goto(`${BASE}/product/alto-wool-coat`, { waitUntil: 'networkidle0' })
const title1 = await page.title()
check('PDP sets its own document title', title1.includes('Alto Wool Coat'), title1)

const metaDescription = await page.$eval('meta[name="description"]', (el) => el.getAttribute('content') ?? '')
check('PDP sets a meta description', metaDescription.length > 40, `${metaDescription.length} chars`)

// Adding without a size must be blocked with a message.
await page.evaluate(() => {
  const button = [...document.querySelectorAll('button')].find((b) => b.textContent?.includes('Add to bag'))
  button?.click()
})
await wait(300)
const alertText = await page.evaluate(() => document.querySelector('[role="alert"]')?.textContent?.trim() ?? '')
check('Add without a size shows a validation message', alertText.includes('Choose a size'), alertText)

await page.evaluate(() => {
  const size = [...document.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'M')
  size?.click()
})
await wait(200)
await page.evaluate(() => {
  const button = [...document.querySelectorAll('button')].find((b) => b.textContent?.includes('Add to bag'))
  button?.click()
})
await wait(500)
const toast = await page.evaluate(() => document.body.innerText.includes('Added to your bag'))
check('Add to bag shows a confirmation toast', toast)

const badge = await page.evaluate(() => {
  const link = document.querySelector('a[href="/cart"]')
  return link?.textContent?.trim() ?? ''
})
check('Header bag count updates', badge.includes('1'), badge)

// 2. Persistence across a reload
await page.reload({ waitUntil: 'networkidle0' })
const badgeAfterReload = await page.evaluate(
  () => document.querySelector('a[href="/cart"]')?.textContent?.trim() ?? '',
)
check('Cart survives a reload (localStorage)', badgeAfterReload.includes('1'), badgeAfterReload)

// 3. Cart page quantity + totals + demo checkout dialog
await page.goto(`${BASE}/cart`, { waitUntil: 'networkidle0' })
const summaryBefore = await page.evaluate(() => document.body.innerText.includes('$480'))
check('Cart lists the added line and subtotal', summaryBefore)

await page.evaluate(() => {
  const button = [...document.querySelectorAll('button')].find((b) => b.getAttribute('aria-label') === 'Increase quantity for alto wool coat')
  button?.click()
})
await wait(400)
const hasTotal960 = await page.evaluate(() => document.body.innerText.includes('$960'))
check('Quantity change recalculates the total', hasTotal960)

await page.evaluate(() => {
  const button = [...document.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'Checkout')
  button?.click()
})
await wait(400)
const dialog = await page.evaluate(() => document.querySelector('[role="dialog"]')?.textContent ?? '')
check('Checkout opens the demo-only dialog', dialog.includes('placeholder'), dialog.slice(0, 60))

// 4. Search + filter + sort
await page.goto(`${BASE}/collection?q=cashmere`, { waitUntil: 'networkidle0' })
const searchCount = await page.evaluate(() => document.querySelector('h1')?.textContent ?? '')
const searchPieces = await page.evaluate(() => {
  const match = document.body.innerText.match(/(\d+)\s+pieces?/i)
  return match ? Number(match[1]) : -1
})
check('Search narrows the collection', searchPieces > 0 && searchPieces < 14, `${searchCount} -> ${searchPieces} pieces`)

await page.goto(`${BASE}/collection?category=Outerwear&sort=price-asc`, { waitUntil: 'networkidle0' })
const prices = await page.evaluate(() =>
  [...document.querySelectorAll('article')].map((card) => {
    const match = card.innerText.match(/\$(\d+)/)
    return match ? Number(match[1]) : null
  }),
)
const sorted = prices.every(
  (price, index) => index === 0 || (price !== null && prices[index - 1] !== null && price >= (prices[index - 1] ?? 0)),
)
check('Price: low to high sorts the filtered cards', sorted && prices.length === 3, JSON.stringify(prices))

// 5. Wishlist
await page.goto(`${BASE}/collection`, { waitUntil: 'networkidle0' })
await page.evaluate(() => {
  const button = document.querySelector('button[aria-label^="Save "]')
  button?.click()
})
await wait(400)
await page.goto(`${BASE}/wishlist`, { waitUntil: 'networkidle0' })
const wishlistCards = await page.evaluate(() => document.querySelectorAll('article').length)
check('Saved piece appears on the wishlist page', wishlistCards >= 1, `${wishlistCards} cards`)

// 6. 404 route
await page.goto(`${BASE}/does-not-exist`, { waitUntil: 'networkidle0' })
const notFound = await page.evaluate(() => document.body.innerText.includes('not in the collection'))
check('Unknown route renders the 404 page', notFound)

// 7. Accessibility spot checks
await page.goto(`${BASE}/`, { waitUntil: 'networkidle0' })
const a11y = await page.evaluate(() => {
  const imgs = [...document.images]
  const missingAlt = imgs.filter((img) => !img.hasAttribute('alt')).length
  const landmarks = ['header', 'nav', 'main', 'footer'].filter((tag) => document.querySelector(tag)).length
  const h1s = document.querySelectorAll('h1').length
  return { missingAlt, landmarks, h1s, images: imgs.length }
})
check('Every image has an alt attribute', a11y.missingAlt === 0, `${a11y.images} images`)
check('Landmarks present and a single h1', a11y.landmarks === 4 && a11y.h1s === 1, JSON.stringify(a11y))

await browser.close()
const failed = results.filter((r) => !r.pass)
console.log(`\n${results.length - failed.length}/${results.length} checks passed`)
process.exit(failed.length ? 1 : 0)
