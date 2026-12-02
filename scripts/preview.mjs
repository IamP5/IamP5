// Serves README.md the way a GitHub profile shows it, to check a build before pushing.
// GitHub's own Markdown API renders and sanitizes the HTML. The SVGs go out with the
// Content-Security-Policy that raw.githubusercontent.com sends, so an SVG that works
// here works on GitHub. Open /?theme=light for the light variants and /?w=343 for a phone.
// /seek?t=5.9&names=roll-a-dark,roll-b-dark freezes those assets 5.9 seconds into their
// animations, to check one frame or how two cards line up in time.
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { here } from './lib.mjs'

const PORT = 4173
const RAW_CSP = "default-src 'none'; style-src 'unsafe-inline'; sandbox"
const page = { dark: { bg: '#0d1117', fg: '#f0f6fc', link: '#4493f8' }, light: { bg: '#ffffff', fg: '#1f2328', link: '#0969da' } }

function render(theme) {
	const text = readFileSync(here('../README.md'), 'utf8')
	let html = execFileSync('gh', ['api', 'markdown', '--input', '-'], { input: JSON.stringify({ text, mode: 'markdown' }), encoding: 'utf8' })
	html = html.replace(/<source[^>]*>/g, '')
	return theme === 'light' ? html.replaceAll('-dark.svg', '-light.svg') : html
}

createServer((req, res) => {
	const url = new URL(req.url, `http://localhost:${PORT}`)
	if (url.pathname.startsWith('/assets/') && /^\/assets\/[\w-]+\.svg$/.test(url.pathname)) {
		// The seek page scripts the SVG's animations, which the sandbox in GitHub's CSP forbids.
		const headers = url.searchParams.has('seekable') ? {} : { 'content-security-policy': RAW_CSP }
		res.writeHead(200, { 'content-type': 'image/svg+xml', 'cache-control': 'no-store', ...headers })
		return res.end(readFileSync(here(`..${url.pathname}`)))
	}
	if (url.pathname === '/seek') {
		const names = (url.searchParams.get('names') ?? '').split(',').filter((name) => /^[\w-]+$/.test(name))
		const bg = names.some((name) => name.endsWith('-light')) ? page.light.bg : page.dark.bg
		res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' })
		return res.end(`<!doctype html><meta charset="utf-8"><title>Seek</title><body style="margin:0;padding:16px;background:${bg}">` +
			names.map((name) => `<iframe src="/assets/${name}.svg?seekable" style="border:0;width:412px;height:270px"></iframe>`).join(' ') +
			`<script>const t=${Number(url.searchParams.get('t')) || 0}*1000;for(const f of document.querySelectorAll('iframe'))f.onload=()=>{for(const a of f.contentDocument.getAnimations()){a.pause();a.currentTime=t}}</script>`)
	}
	if (url.pathname !== '/') return res.writeHead(404).end()
	const theme = url.searchParams.get('theme') === 'light' ? 'light' : 'dark'
	const w = Number(url.searchParams.get('w')) || 846
	const c = page[theme]
	res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' })
	res.end(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>README preview</title><style>
		body{margin:0;padding:16px;background:${c.bg};color:${c.fg};font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif}
		article{max-width:${w}px;margin:0 auto}
		article p{margin:0 0 16px}
		article img{max-width:100%;box-sizing:content-box;border-style:none}
		article a{color:${c.link};text-decoration:none}
	</style><article class="markdown-body">${render(theme)}</article>`)
}).listen(PORT, () => console.log(`http://localhost:${PORT}`))
