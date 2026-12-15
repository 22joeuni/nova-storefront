import puppeteer from 'puppeteer-core'
import fs from 'node:fs'

const BASE = process.env.BASE ?? 'http://127.0.0.1:4173'
const OUT = 'screenshots'
fs.mkdirSync(OUT, { recursive: true })

const CART = [
  { key: 'p-alto-coat::M::Camel', productId: 'p-alto-coat', size: 'M', color: 'Camel', quantity: 1 },
  { key: 'p-halden-crew::S::Grey melange', productId: 'p-halden-crew', size: 'S', color: 'Grey melange', quantity: 2 },
  { key: 'p-orbit-tote::One size::Cognac', productId: 'p-orbit-tote', size: 'One size', color: 'Cognac', quantity: 1 },
]
const WISHLIST = ['p-fjord-parka', 'p-vela-blouse', 'p-sable-scarf']

const DESKTOP = { width: 1440, height: 900, deviceScaleFactor: 1 }
const MOBILE = { width: 390, height: 844, deviceScaleFactor: 2 }

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--font-render-hinting=none', '--hide-scrollbars'],
})

async function seed(page) {
  await page.evaluate(
    (cart, wishlist) => {
      localStorage.setItem('nova.cart.v1', JSON.stringify(cart))
      localStorage.setItem('nova.wishlist.v1', JSON.stringify(wishlist))
    },
    CART,
    WISHLIST,
  )
}

async function shoot(name, path, viewport, opts = {}) {
  const page = await browser.newPage()
  await page.setViewport(viewport)
  await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' })
  if (opts.seed) await seed(page)
  await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle0', timeout: 60000 })
  await page.evaluate(() => document.fonts.ready)
  // Walk the page so lazy-loaded images below the fold actually decode before capture.
  await page.evaluate(async () => {
    const step = Math.round(window.innerHeight * 0.8)
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y)
      await new Promise((r) => setTimeout(r, 120))
    }
    window.scrollTo(0, 0)
    await Promise.all(
      [...document.images].map((img) =>
        img.complete ? Promise.resolve() : img.decode().catch(() => undefined),
      ),
    )
  })
  await new Promise((r) => setTimeout(r, 700))
  if (opts.action) await opts.action(page)
  await new Promise((r) => setTimeout(r, 400))
  const file = `${OUT}/${name}.png`
  await page.screenshot({ path: file, fullPage: opts.fullPage !== false })
  const title = await page.title()
  console.log(`${name} -> ${file} (${title})`)
  await page.close()
}

await shoot('home-desktop', '/', DESKTOP, { fullPage: true })
await shoot('collection-desktop', '/collection', DESKTOP, { fullPage: true })
await shoot('product-desktop', '/product/alto-wool-coat', DESKTOP, { fullPage: true })
await shoot('cart-desktop', '/cart', DESKTOP, { seed: true, fullPage: true })
await shoot('wishlist-desktop', '/wishlist', DESKTOP, { seed: true, fullPage: true })
await shoot('collection-filtered-desktop', '/collection?category=Outerwear&sort=price-asc', DESKTOP, { fullPage: true })
await shoot('search-desktop', '/collection?q=wool', DESKTOP, { fullPage: true })

await shoot('home-mobile', '/', MOBILE, { fullPage: true })
await shoot('collection-mobile', '/collection', MOBILE, { fullPage: true })
await shoot('product-mobile', '/product/alto-wool-coat', MOBILE, { fullPage: true })
await shoot('cart-mobile', '/cart', MOBILE, { seed: true, fullPage: true })
await shoot('menu-mobile', '/', MOBILE, {
  fullPage: false,
  action: async (page) => {
    await page.click('button[aria-label="Open menu"]')
    await new Promise((r) => setTimeout(r, 500))
  },
})
await shoot('filters-mobile', '/collection', MOBILE, {
  fullPage: false,
  action: async (page) => {
    await page.evaluate(() => {
      const button = [...document.querySelectorAll('button')].find((b) =>
        b.textContent?.trim().startsWith('Filters'),
      )
      button?.click()
    })
    await new Promise((r) => setTimeout(r, 500))
  },
})

await browser.close()
