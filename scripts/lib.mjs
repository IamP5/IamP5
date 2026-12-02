import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import opentype from 'opentype.js'

export const here = (p) => fileURLToPath(new URL(p, import.meta.url))
export const r = (n) => +n.toFixed(2)

const FONT_FILES = {
	sans: 'Geist-Regular',
	medium: 'Geist-Medium',
	semi: 'Geist-SemiBold',
	mono: 'GeistMono-Regular',
	monoMedium: 'GeistMono-Medium',
}

const fonts = Object.fromEntries(
	Object.entries(FONT_FILES).map(([key, file]) => {
		const b = readFileSync(here(`./fonts/${file}.otf`))
		return [key, opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength))]
	}),
)

// GitHub serves repo SVGs with a CSP that blocks fonts, so every string becomes outlines.
export function layout(str, { font = 'sans', size, tracking = 0 }) {
	const f = fonts[font]
	const k = size / f.unitsPerEm
	const glyphs = f.stringToGlyphs(str)
	let x = 0
	const out = glyphs.map((g, i) => {
		if (g.index === 0) throw new Error(`${FONT_FILES[font]} has no glyph for a character in "${str}"`)
		const at = x
		const next = glyphs[i + 1]
		x += g.advanceWidth * k + (next ? f.getKerningValue(g, next) * k + tracking * size : 0)
		return g.getPath(at, 0, size).toPathData(2).replace(/\.(\d*?)0+(?!\d)/g, (_, kept) => (kept ? `.${kept}` : ''))
	})
	return { glyphs: out, width: x }
}

export const width = (str, o) => layout(str, o).width

export function text(str, { x = 0, y = 0, anchor = 'start', fill, max, cls, opacity, ...o }) {
	const { glyphs, width: w } = layout(str, o)
	if (max && w > max) throw new Error(`"${str}" is ${w.toFixed(0)}px wide, the limit is ${max}px`)
	const dx = anchor === 'end' ? -w : anchor === 'middle' ? -w / 2 : 0
	const attrs = [
		cls && `class="${cls}"`,
		`transform="translate(${r(x + dx)} ${y})"`,
		`fill="${fill}"`,
		opacity != null && `opacity="${opacity}"`,
	]
	return `<path ${attrs.filter(Boolean).join(' ')} d="${glyphs.join('')}"/>`
}

export function rich(segments, { x, y, size, fills, fonts: fontOf = ['sans', 'sans'], max }) {
	let at = x
	const out = segments.map(([str, strong = 0]) => {
		const o = { font: fontOf[strong], size }
		const el = text(str, { ...o, x: r(at), y, fill: fills[strong] })
		at += width(str, o)
		return el
	})
	if (max && at - x > max) throw new Error(`rich line at y=${y} is ${(at - x).toFixed(0)}px wide, the limit is ${max}px`)
	return out.join('')
}

// Jardim Depressa's palette, from the band's landing page.
export const JD = { cream: '#efeeea', black: '#1f1f1f', blue: '#7d9bff', coral: '#ec6060' }

export const themes = {
	dark: {
		name: 'dark',
		fg: '#ededed',
		muted: '#a1a1a1',
		faint: '#737373',
		line: 'rgba(255,255,255,.1)',
		lineStrong: 'rgba(255,255,255,.2)',
		card: 'rgba(255,255,255,.025)',
		raised: 'rgba(255,255,255,.07)',
		accent: JD.blue,
		onAccent: '#0a0a0a',
		coral: JD.coral,
		paper: JD.cream,
		ink: JD.black,
	},
	light: {
		name: 'light',
		fg: '#171717',
		muted: '#5c5c5c',
		faint: '#8a8a8a',
		line: 'rgba(0,0,0,.1)',
		lineStrong: 'rgba(0,0,0,.22)',
		card: 'rgba(0,0,0,.018)',
		raised: 'rgba(0,0,0,.055)',
		accent: '#3f5fe0',
		onAccent: '#ffffff',
		coral: '#d64545',
		paper: JD.black,
		ink: JD.cream,
	},
}

export function brandPaths(name) {
	const src = readFileSync(here(`./brand/${name}.svg`), 'utf8')
	return [...src.matchAll(/\sd="([^"]+)"/g)].map((m) => `<path d="${m[1]}"/>`).join('')
}

export function svg({ w, h, label, css = '', body }) {
	const style = `${css}@media (prefers-reduced-motion:reduce){*{animation:none!important}}`
	return (
		`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" fill="none" role="img" aria-label="${label}">` +
		`<title>${label}</title><style>${style.replace(/\s*\n\s*/g, '')}</style>${body.replace(/\n\s*/g, '')}</svg>\n`
	)
}

// A pluck is a bowed copy of a string. It rings over the resting line, then fades out.
export function pluckFrames(name, { hits, step }) {
	const decay = [1, -0.72, 0.5, -0.33, 0.2, -0.1]
	const rest = 'transform:scaleY(0);opacity:0'
	const frames = hits[0] > 0 ? [[0, rest]] : []
	for (const at of hits) {
		if (at > 0) frames.push([at - 0.01, rest])
		decay.forEach((k, i) => frames.push([at + i * step, `transform:scaleY(${k})${i === 0 ? ';opacity:1' : ''}`]))
		frames.push([at + decay.length * step, rest])
	}
	if (hits[0] === 0) frames.push([99.99, rest], [100, 'transform:scaleY(1);opacity:1'])
	else frames.push([100, rest])
	if (frames.some(([p], i) => i > 0 && p <= frames[i - 1][0])) throw new Error(`${name}: hits ${hits} overlap at step ${step}`)
	return `@keyframes ${name}{${frames.map(([p, css]) => `${r(p)}%{${css}}`).join('')}}`
}
