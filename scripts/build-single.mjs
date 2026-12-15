// Packages the production build into one HTML file that opens from disk.
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'

const dist = 'dist-single'
const imgDir = '/tmp/single-img'

// The inlined photos are a resized copy of public/img (900 px wide keeps the
// single file near 6.5 MB instead of 12). Build that copy if it is not there.
if (!fs.existsSync(imgDir)) {
  fs.mkdirSync(imgDir, { recursive: true })
  for (const file of fs.readdirSync('public/img')) {
    if (!file.endsWith('.jpg')) continue
    const source = path.join('public/img', file)
    const target = path.join(imgDir, file)
    try {
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', source, '-vf', 'scale=900:-1', target])
    } catch {
      fs.copyFileSync(source, target)
    }
  }
  console.log(`prepared ${fs.readdirSync(imgDir).length} images in ${imgDir}`)
}

const html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')

const dataUri = (file) => `data:image/jpeg;base64,${fs.readFileSync(file).toString('base64')}`

let out = html

// Inline the JS bundle and the stylesheet.
out = out.replace(/<script type="module"[^>]*src="\.?\/?(assets\/[^"]+\.js)"[^>]*><\/script>/g, (_, file) => {
  const js = fs.readFileSync(path.join(dist, file), 'utf8').replace(/<\/script>/g, '<\\/script>')
  return `<script type="module">\n${js}\n</script>`
})
out = out.replace(/<link rel="stylesheet"[^>]*href="\.?\/?(assets\/[^"]+\.css)"[^>]*>/g, (_, file) => {
  return `<style>\n${fs.readFileSync(path.join(dist, file), 'utf8')}\n</style>`
})

// Replace every image and font reference with an inline data URI.
const imageMap = new Map()
for (const file of fs.readdirSync(imgDir)) {
  imageMap.set(file, dataUri(path.join(imgDir, file)))
}
const fontMap = new Map()
for (const file of fs.readdirSync('public/fonts')) {
  const mime = file.endsWith('.woff2') ? 'font/woff2' : 'font/woff'
  fontMap.set(file, `data:${mime};base64,${fs.readFileSync(path.join('public/fonts', file)).toString('base64')}`)
}

let replacedImages = 0
out = out.replace(/["'(`]\.?\/?img\/([A-Za-z0-9_-]+\.jpg)/g, (match, file) => {
  const uri = imageMap.get(file)
  if (!uri) return match
  replacedImages += 1
  return match[0] + uri
})

let replacedFonts = 0
out = out.replace(/url\(["']?\.{0,2}\/?fonts\/([A-Za-z0-9_-]+\.woff2)["']?\)/g, (match, file) => {
  const uri = fontMap.get(file)
  if (!uri) return match
  replacedFonts += 1
  return `url("${uri}")`
})

// Fonts are embedded above, so drop the preload hints that point at files on disk.
out = out.replace(/\s*<link rel="preload"[^>]*fonts\/[^>]*>/g, '')

// Inline the favicon too, so the file has no external requests at all.
const favicon = fs.readFileSync('public/favicon.svg', 'utf8')
out = out.replace(/href="\.?\/?favicon\.svg"/, `href="data:image/svg+xml;base64,${Buffer.from(favicon).toString('base64')}"`)

fs.mkdirSync('/downloads', { recursive: true })
fs.writeFileSync('/downloads/nova-storefront.html', out)
console.log(`wrote /downloads/nova-storefront.html (${(out.length / 1024 / 1024).toFixed(2)} MB)`)
console.log(`images inlined: ${replacedImages}, fonts inlined: ${replacedFonts}`)
console.log('leftover asset refs:', (out.match(/\.?\/?assets\/[A-Za-z0-9._-]+\.(js|css)/g) ?? []).length)
