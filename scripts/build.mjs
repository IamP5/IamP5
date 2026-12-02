import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { profile } from '../profile.config.mjs'
import { art } from './art.mjs'
import { brandPaths, here, layout, pluckFrames, r, rich, svg, text, themes, width } from './lib.mjs'

// GitHub lays a profile README out 846px wide. Full-width images use that
// viewBox and keep their content between X and R, where the card edges fall.
const W = 846
const X = 15
const R = 831
const CARD_W = 412

const PING = `
	.ping{animation:ping 2.6s cubic-bezier(0,0,.2,1) infinite}
	@keyframes ping{0%{transform:scale(1);opacity:.7}70%,100%{transform:scale(3.4);opacity:0}}`
const dot = (t, x, y) =>
	`<g transform="translate(${x} ${y})"><circle class="ping" opacity="0" r="3" fill="${t.accent}"/><circle r="3" fill="${t.accent}"/></g>`

function hero(t) {
	const H = 328
	const strings = [76, 148, 220, 292]
	const frets = Array.from({ length: 13 }, (_, n) => r(X + (R - X) * 2 * (1 - 2 ** (-n / 12))))
	const pulls = [12, -16, 16, -20]
	const periods = [7, 9.5, 8, 11]

	const h1 = layout(profile.name, { font: 'semi', size: 60, tracking: -0.045 })
	const letters = h1.glyphs
		.map((d, i) => d && `<path class="h" style="animation-delay:${150 + i * 24}ms" fill="${t.fg}" d="${d}"/>`)
		.filter(Boolean)
		.join('')

	const tag = { font: 'mono', size: 10, tracking: 0.1 }
	let cx = X + width('NOW BUILDING', tag) + 14
	const mono = { font: 'mono', size: 11 }
	const inlays = [[9, 184], [12, 112], [12, 256]].map(([n, y]) => `<circle cx="${r((frets[n - 1] + frets[n]) / 2)}" cy="${y}" r="3" fill="${t.line}"/>`).join('')
	const chips = `<g class="f" style="animation-delay:.8s">${text('NOW BUILDING', { ...tag, fill: t.faint, x: X, y: 260 })}</g>` + profile.now.map((name, i) => {
		const w = width(name, mono) + 22
		const el =
			`<rect x="${r(cx) + 0.5}" y="243.5" width="${r(w)}" height="25" rx="7" fill="${t.card}" stroke="${t.line}"/>` +
			text(name, { ...mono, fill: t.muted, x: r(cx + 11), y: 260 })
		cx += w + 8
		return `<g class="f" style="animation-delay:${0.85 + i * 0.07}s">${el}</g>`
	}).join('')

	return svg({
		w: W,
		h: H,
		label: `${profile.name}. ${profile.eyebrow.replace(/\s+·\s+/, ' in ')}.`,
		css: `
			.h{animation:rise .8s cubic-bezier(.2,.7,.2,1) both}
			.f{animation:fade 1s ease both}
			${strings.map((_, i) => `.s${i}{animation:pl${i} ${periods[i]}s ease-in-out ${r(1.15 + i * 0.09)}s infinite}`).join('')}
			${strings.map((_, i) => pluckFrames(`pl${i}`, { hits: [0], step: r(15 / periods[i]) })).join('')}
			@keyframes rise{from{opacity:0;transform:translateY(14px)}}
			@keyframes fade{from{opacity:0}}
			${PING}`,
		body:
			`<radialGradient id="m" gradientUnits="userSpaceOnUse" cx="700" cy="184" r="640">` +
			`<stop offset="0" stop-color="#fff"/><stop offset=".42" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity=".1"/></radialGradient>` +
			`<mask id="fade"><rect width="${W}" height="${H}" fill="url(#m)"/></mask>` +
			`<g mask="url(#fade)"><g class="f" style="animation-delay:.3s">` +
			`<path stroke="${t.line}" d="${frets.map((x) => `M${x} ${strings[0]}V${strings[3]}`).join('')}"/>` + inlays +
			strings.map((y, i) =>
				`<path stroke="${t.lineStrong}" stroke-width="${1 + i * 0.25}" d="M0 ${y}H${W}"/>` +
				`<g transform="translate(0 ${y})"><path class="s${i}" opacity="0" vector-effect="non-scaling-stroke" stroke="${t.accent}" stroke-width="${1 + i * 0.25}" d="M250 0Q548 ${pulls[i]} ${W} 0"/></g>`).join('') +
			`</g></g>` +
			`<g class="f" style="animation-delay:1s">${['G', 'D', 'A', 'E'].map((n, i) => text(n, { font: 'mono', size: 9, fill: t.faint, x: R, y: strings[i] - 8, anchor: 'end' })).join('')}</g>` +
			`<g class="f">${dot(t, X + 4, 48)}` +
			text(profile.eyebrow.toUpperCase(), { font: 'mono', size: 11, tracking: 0.08, fill: t.muted, x: X + 16, y: 52 }) +
			text(`@${profile.handle}`, { font: 'mono', size: 11, fill: t.faint, x: R, y: 52, anchor: 'end' }) + `</g>` +
			`<g transform="translate(${X - 3} 134)">${letters}</g>` +
			profile.lede.map((line, i) =>
				`<g class="f" style="animation-delay:${0.6 + i * 0.1}s">${rich(line, { x: X, y: 178 + i * 26, size: 18, fills: [t.muted, t.fg], max: 640 })}</g>`).join('') +
			chips,
	})
}

function marquee(t) {
	const H = 44
	const o = { font: 'mono', size: 11.5, tracking: 0.02 }
	let x = 0
	const one = profile.stack.map((name) => {
		const el = text(name, { ...o, fill: t.muted, x: r(x), y: 26 })
		x += width(name, o) + 20
		const sep = text('/', { ...o, fill: t.faint, opacity: 0.55, x: r(x), y: 26 })
		x += width('/', o) + 20
		return el + sep
	}).join('')
	const loop = r(x)
	return svg({
		w: W,
		h: H,
		label: `Stack: ${profile.stack.join(', ')}.`,
		css: `.mq{animation:mq ${Math.round(loop / 26)}s linear infinite}@keyframes mq{to{transform:translateX(-${loop}px)}}`,
		body:
			`<linearGradient id="e" gradientUnits="userSpaceOnUse" x1="${X}" x2="${R}"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".1" stop-color="#fff"/><stop offset=".9" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>` +
			`<mask id="edge"><rect width="${W}" height="${H}" fill="url(#e)"/></mask>` +
			`<path stroke="${t.line}" d="M${X} 6.5H${R}M${X} 37.5H${R}"/>` +
			`<g mask="url(#edge)"><g class="mq"><g id="one">${one}</g><use href="#one" x="${loop}"/></g></g>`,
	})
}

const accentFade = (t, vertical) =>
	`<linearGradient id="b"${vertical ? ' x2="0" y2="1"' : ''}><stop stop-color="${t.accent}" stop-opacity="0"/><stop offset=".5" stop-color="${t.accent}"/><stop offset="1" stop-color="${t.accent}" stop-opacity="0"/></linearGradient>`

// A short highlight that runs along a hairline from x to x + len.
function beam(t, { x, y, len }) {
	return {
		css: `.beam{animation:beam 8s cubic-bezier(.6,0,.4,1) infinite}@keyframes beam{0%{transform:translateX(0)}55%,100%{transform:translateX(${r(len + 120)}px)}}`,
		body:
			accentFade(t) +
			`<clipPath id="c"><rect x="${x}" y="${y - 4}" width="${r(len)}" height="8"/></clipPath>` +
			`<g clip-path="url(#c)"><rect class="beam" x="${x - 120}" y="${y - 0.5}" width="120" height="1" fill="url(#b)"/></g>`,
	}
}

function section(t, { index, title, note }) {
	const y = 34
	const o = { font: 'mono', size: 11, tracking: 0.1 }
	const titleX = X + width(index, o) + 12
	const from = r(titleX + width(title.toUpperCase(), o) + 16)
	const to = r(R - width(note.toUpperCase(), { ...o, size: 10 }) - 16)
	const sweep = beam(t, { x: from, y: y - 3.5, len: to - from })
	return svg({
		w: W,
		h: 52,
		label: title,
		css: sweep.css,
		body:
			text(index, { ...o, fill: t.accent, x: X, y }) +
			text(title.toUpperCase(), { ...o, fill: t.fg, x: r(titleX), y }) +
			`<path stroke="${t.line}" d="M${from} ${y - 3.5}H${to}"/>` +
			sweep.body +
			text(note.toUpperCase(), { ...o, size: 10, fill: t.faint, x: R, y, anchor: 'end' }),
	})
}

// Every card is 412 by 270 with the same inset, so any two sit side by side at
// 846px and stack on a phone.
function shell(t, { label, css = '', body, paper = false }) {
	const base = paper
		? `<pattern id="grain" width="120" height="120" patternUnits="userSpaceOnUse">${speckle(t.ink)}</pattern><rect x="6" y="4" width="400" height="260" rx="10" fill="${t.paper}"/>`
		: `<rect x="6.5" y="4.5" width="399" height="259" rx="10" fill="${t.card}" stroke="${t.line}"/>`
	const grain = paper ? `<rect x="6" y="4" width="400" height="260" rx="10" fill="url(#grain)"/>` : ''
	return svg({ w: CARD_W, h: 270, label, css, body: `<g transform="translate(0 1)">${base}${body}${grain}</g>` })
}

// Photocopy speckle. A turbulence filter would look closer to film grain, but the
// browser recomputes a filter on every frame of the tab animation.
function speckle(color) {
	let seed = 7
	const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
	return Array.from({ length: 150 }, () => {
		const size = r(0.5 + rand() * 0.9)
		return `<rect x="${r(rand() * 119)}" y="${r(rand() * 119)}" width="${size}" height="${size}" fill="${color}" opacity="${r(0.05 + rand() * 0.13)}"/>`
	}).join('')
}

function chipRow(items, { y, font, pad, gap, draw }) {
	let x = 26
	const out = items.map((item) => {
		const w = width(item, font) + pad * 2
		const el = draw(item, r(x), r(w), y)
		x += w + gap
		return el
	}).join('')
	if (x - gap > 386) throw new Error(`"${items.join(', ')}" is ${Math.round(x - gap - 26)}px wide, the limit is 360px`)
	return out
}

const kicker = (str, t, o) => text(str.toUpperCase(), { font: 'mono', size: 10, tracking: 0.1, fill: t.faint, y: 42.5, ...o })

function card(t, p) {
	const { css, body } = art[p.art](t)
	const mono = { font: 'mono', size: 9.5 }
	const tags = chipRow(p.tags, {
		y: 226.5, font: mono, pad: 7, gap: 6,
		draw: (tag, x, w, y) => `<rect x="${x + 0.5}" y="${y}" width="${w}" height="19" rx="5.5" stroke="${t.line}"/>` + text(tag, { ...mono, fill: t.faint, x: x + 7, y: y + 13 }),
	})
	return shell(t, {
		label: `${p.title}. ${p.blurb.join(' ')}`,
		css,
		body:
			`<clipPath id="art"><path d="M6 136V14a10 10 0 0 1 10-10h380a10 10 0 0 1 10 10v122z"/></clipPath>` +
			`<pattern id="dots" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r=".75" fill="${t.line}"/></pattern>` +
			`<g clip-path="url(#art)"><rect x="6" y="4" width="400" height="132" fill="url(#dots)"/><g transform="translate(6 4)">${body}</g></g>` +
			`<path stroke="${t.line}" d="M7 136.5H405"/>` +
			text(p.title, { font: 'medium', size: 15, tracking: -0.01, fill: t.fg, x: 26, y: 166 }) +
			text('↗', { font: 'sans', size: 14, fill: t.faint, x: 386, y: 166, anchor: 'end' }) +
			p.blurb.map((line, i) => text(line, { font: 'sans', size: 12.5, fill: t.muted, x: 26, y: 188 + i * 18, max: 362 })).join('') +
			tags,
	})
}

function now(t) {
	const { role, facts } = profile.career
	const sweep = beam(t, { x: 26, y: 118.5, len: 360 })
	const rows = facts.map(([key, value], i) => {
		const y = 118 + i * 35
		return (
			`<path stroke="${t.line}" d="M26 ${y + 0.5}H386"/>` +
			kicker(key, t, { x: 26, y: y + 22 }) +
			text(value, { font: 'sans', size: 13, fill: t.fg, x: 386, y: y + 22, anchor: 'end', max: 250 })
		)
	}).join('')
	return shell(t, {
		label: `Now: ${role}. ${facts.map(([key, value]) => `${key}: ${value}`).join('. ')}.`,
		css: PING + sweep.css,
		body:
			dot(t, 29, 39) +
			kicker('Now', t, { x: 40 }) +
			text(role, { font: 'medium', size: 21, tracking: -0.02, fill: t.fg, x: 26, y: 86, max: 360 }) +
			rows +
			sweep.body,
	})
}

function timeline(t) {
	const { source, span, years } = profile.career
	const top = 76
	const step = 34
	const travel = step * (years.length - 1)
	const rows = years.map(({ year, title, detail }, i) => {
		const cy = top + i * step
		const last = i === years.length - 1
		return (
			`<g transform="translate(33 ${cy})">` +
			(last ? `<circle class="ping" opacity="0" r="3.5" fill="${t.accent}"/>` : '') +
			`<circle${last ? '' : ` class="nd" style="animation-delay:${i - 10}s"`} r="3.5" fill="${last ? t.accent : t.faint}"/></g>` +
			text(year, { font: 'mono', size: 10.5, fill: last ? t.accent : t.muted, x: 50, y: cy + 3.5 }) +
			text(title, { font: 'medium', size: 12.5, fill: t.fg, x: 90, y: cy + 4, max: 104 }) +
			text(detail, { font: 'sans', size: 11.5, fill: t.muted, x: 206, y: cy + 4, max: 180 })
		)
	}).join('')
	return shell(t, {
		label: `${source}, ${span}: ${years.map((c) => `${c.year}, ${c.title}`).join('. ')}.`,
		css: `
			.nd{animation:nd 10s ease-out infinite}
			.run{animation:run 10s linear infinite}
			@keyframes nd{0%{transform:scale(1.7);fill:${t.accent}}9%,100%{transform:scale(1);fill:${t.faint}}}
			@keyframes run{0%{transform:translateY(0);opacity:0}3%,47%{opacity:1}50%,100%{transform:translateY(${travel}px);opacity:0}}
			${PING}`,
		body:
			accentFade(t, true) +
			`<clipPath id="c"><rect x="29" y="${top}" width="8" height="${travel}"/></clipPath>` +
			kicker(source, t, { x: 26 }) +
			kicker(span, t, { x: 386, anchor: 'end' }) +
			`<path stroke="${t.line}" d="M33 ${top}V${top + travel}"/>` +
			`<g clip-path="url(#c)"><rect class="run" opacity="0" x="32.5" y="${top - 35}" width="1" height="70" fill="url(#b)"/></g>` +
			rows,
	})
}

function bandInfo(t) {
	const { line, detail, releases } = profile.band
	const mono = { font: 'mono', size: 10 }
	return shell(t, {
		paper: true,
		label: `Jardim Depressa. ${line} ${detail} Releases: ${releases.join(', ')}.`,
		body:
			kicker('Off the clock', t, { x: 26, fill: t.ink, opacity: 0.55 }) +
			`<g transform="translate(26 62) scale(.165)" fill="${t.ink}">${brandPaths('logo-tipografico')}</g>` +
			text(line, { font: 'medium', size: 14.5, fill: t.ink, x: 26, y: 174, max: 360 }) +
			text(detail, { font: 'sans', size: 12.5, fill: t.ink, opacity: 0.68, x: 26, y: 195, max: 360 }) +
			chipRow(releases, {
				y: 221.5, font: mono, pad: 9, gap: 6,
				draw: (name, x, w, y) => `<rect x="${x + 0.5}" y="${y}" width="${w}" height="23" rx="6.5" stroke="${t.ink}" stroke-opacity=".28"/>` + text(name, { ...mono, fill: t.ink, opacity: 0.8, x: x + 9, y: y + 15 }),
			}),
	})
}

function bandTab(t) {
	const { riff } = profile.band
	const strings = [98, 138, 178, 218]
	const left = 48
	const right = 386
	const head = 94
	const slot = 40
	const loop = slot * 8
	const beat = 0.6
	const period = beat * 8
	const phase = (n) => `style="animation-delay:${r(n.slot * beat - period)}s"`

	const notes = [-1, 0, 1].flatMap((k) => riff.map((n) =>
		`<g transform="translate(${head + n.slot * slot + k * loop} ${strings[n.string]})">` +
		`<rect class="nb" ${phase(n)} x="-9" y="-10" width="18" height="20" rx="4" fill="${t.paper}"/>` +
		`<g class="nt" ${phase(n)} fill="${t.ink}">${text(n.fret, { font: 'monoMedium', size: 13, fill: 'inherit', y: 4.6, anchor: 'middle' })}</g>` +
		`</g>`)).join('')

	return shell(t, {
		paper: true,
		label: 'A bass tab in E standard tuning, scrolling past a playhead.',
		css: `
			.roll{animation:roll ${period}s linear infinite}
			.nb{animation:nb ${period}s ease-out infinite}
			.nt{animation:nt ${period}s ease-out infinite}
			${strings.map((_, i) => `.s${i}{animation:bs${i} ${period}s ease-in-out infinite}`).join('')}
			${strings.map((_, i) => pluckFrames(`bs${i}`, { hits: riff.filter((n) => n.string === i).map((n) => (n.slot / 8) * 100), step: 2 })).join('')}
			@keyframes roll{to{transform:translateX(-${loop}px)}}
			@keyframes nb{0%{fill:${t.coral}}16%,100%{fill:${t.paper}}}
			@keyframes nt{0%{fill:${t.paper}}16%,100%{fill:${t.ink}}}`,
		body:
			`<linearGradient id="e" gradientUnits="userSpaceOnUse" x1="${left}" x2="${right}"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".07" stop-color="#fff"/><stop offset=".93" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>` +
			`<mask id="tab"><rect x="${left}" y="68" width="${right - left}" height="180" fill="url(#e)"/></mask>` +
			kicker('Bass tab', t, { x: 26, fill: t.ink, opacity: 0.55 }) +
			kicker('E standard', t, { x: 386, anchor: 'end', fill: t.ink, opacity: 0.55 }) +
			['G', 'D', 'A', 'E'].map((n, i) => text(n, { font: 'mono', size: 10, fill: t.ink, opacity: 0.55, x: 26, y: strings[i] + 3.5 })).join('') +
			strings.map((y, i) =>
				`<path stroke="${t.ink}" stroke-width="${1 + i * 0.4}" d="M${left} ${y}H${right}"/>` +
				`<g transform="translate(0 ${y})"><path class="s${i}" opacity="0" vector-effect="non-scaling-stroke" stroke="${t.coral}" stroke-width="${1.4 + i * 0.4}" d="M${left} 0Q${(left + right) / 2} ${i % 2 ? -20 : 20} ${right} 0"/></g>`).join('') +
			`<g mask="url(#tab)"><g class="roll">${notes}</g></g>` +
			`<path stroke="${t.coral}" stroke-width="1.5" stroke-linecap="round" d="M${head} 78V238"/>` +
			`<path fill="${t.coral}" d="M${head - 4.5} 71h9l-4.5 6z"/>`,
	})
}

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']

// contributions.json is the calendar GitHub draws on the profile. `npm run sync` refreshes it.
function readYear() {
	const { total, weeks: raw } = JSON.parse(readFileSync(here('../contributions.json'), 'utf8'))
	const weeks = raw.map((week) => week.map(([date, count]) => ({ date: new Date(date), count })))
	const days = weeks.flat()
	let streak = 0
	let run = 0
	for (const d of days) streak = Math.max(streak, (run = d.count ? run + 1 : 0))
	return {
		total: total.toLocaleString('en-US'),
		weeks,
		sums: weeks.map((week) => week.reduce((sum, d) => sum + d.count, 0)),
		active: days.filter((d) => d.count).length,
		streak,
		best: Math.max(...days.map((d) => d.count)),
	}
}
const year = readYear()
const rollLabel = `${year.total} contributions in the last year, drawn as a piano roll. ${year.active} active days. Longest streak, ${year.streak} days. Best day, ${year.best}.`

const pulseFrames = (name, hits, rest, on, len) =>
	`@keyframes ${name}{0%{${rest}}${hits.map((p) => `${r(p - 0.02)}%{${rest}}${r(p)}%{${on}}${r(p + len)}%{${rest}}`).join('')}100%{${rest}}}`

// The contribution calendar as a piano roll on two cards, one per half of the year.
// A week is a column and a weekday is a key. A playhead plays side A, then side B. Each
// day lights when the playhead reaches it, its key flashes, and the week's total rings
// in the lane below. Both cards run on one clock, so the playhead leaves A as it enters B.
function rollSide(t, side) {
	const { sums } = year
	const half = Math.ceil(year.weeks.length / 2)
	const first = side * half
	const weeks = year.weeks.slice(first, first + half)
	const left = 26
	const right = 386
	const gx = 58
	const gy = 124
	const gap = 2.6
	const cell = (right - gx - gap * (half - 1)) / half
	const pitch = cell + gap
	const base = 244
	const lane = 28
	const period = 20
	const beat = 0.19
	const at = (w) => ((0.8 + (first + w) * beat) / period) * 100
	// Log brightness. GitHub's quartile levels put all but a few days in the lowest one,
	// because the best day is far above the rest.
	const alpha = (count) => r(0.25 + 0.75 * (Math.log1p(count) / Math.log1p(year.best)))
	const box = `width="${r(cell)}" height="${r(cell)}" rx="2.2"`

	const cells = weeks.map((week, w) => week.map((d) => {
		const pos = `x="${r(gx + w * pitch)}" y="${r(gy + d.date.getUTCDay() * pitch)}"`
		if (!d.count) return `<rect ${pos} ${box} fill="${t.raised}"/>`
		// The ghost keeps the calendar readable before the playhead has lit the day.
		return `<rect ${pos} ${box} fill="${t.accent}" fill-opacity="${r(alpha(d.count) * 0.3)}"/><rect class="n w${w}" ${pos} ${box} fill="${t.accent}" fill-opacity="${alpha(d.count)}"/>`
	}).join('')).join('')

	// Square-root heights: one week holds a fifth of the year, and a linear lane would flatten the rest.
	const peak = Math.max(...sums)
	const stems = weeks.map((_, w) => {
		const sum = sums[first + w]
		if (!sum) return ''
		const cx = r(gx + w * pitch + cell / 2)
		const top = r(base - 4 - (lane - 4) * Math.sqrt(sum / peak))
		const stem = (color) => `<path stroke="${color}" stroke-width="2" d="M${cx} ${base}V${top}"/><circle cx="${cx}" cy="${top}" r="2.5" fill="${color}"/>`
		return `<g opacity=".5">${stem(t.faint)}</g><g class="v w${w}">${stem(t.accent)}</g>`
	}).join('')

	const keyY = (d) => gy + d * pitch - gap / 2
	const sharp = t.name === 'dark' ? '#0a0a0a' : t.fg
	const keys =
		Array.from({ length: 7 }, (_, d) => `<rect class="k${d}" x="${left + 0.5}" y="${r(keyY(d) + 0.5)}" width="23" height="${r(pitch - 1)}" rx="2" fill="${t.raised}" stroke="${t.line}"/>`).join('') +
		[1, 2, 3, 5, 6].map((d) => `<rect x="${left + 0.5}" y="${r(keyY(d) - 3)}" width="14" height="6" rx="1.5" fill="${sharp}" stroke="${t.line}"/>`).join('')
	const keyHits = (d) => weeks.flatMap((week, w) => (week.some((day) => day.count && day.date.getUTCDay() === d) ? [at(w)] : []))

	const months = weeks.flatMap((week, w) => {
		const month = week[0].date.getUTCMonth()
		const before = w === 0 ? year.weeks[first - 1] : weeks[w - 1]
		const starts = before ? before[0].date.getUTCMonth() !== month : weeks[3][0].date.getUTCMonth() === month
		if (!starts) return []
		const x = r(gx + w * pitch)
		return [`<path stroke="${t.line}" d="M${x + 0.5} 112v5"/>` + text(MONTHS[month], { font: 'mono', size: 9, tracking: 0.08, fill: t.faint, x, y: 107 })]
	}).join('')

	const stamp = (d) => `${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`
	const stat = ([label, value], i) =>
		kicker(label, t, { x: left + i * 126, y: 70, size: 9.5 }) + text(value, { font: 'medium', size: 15, fill: t.fg, x: left + i * 126, y: 90 })
	const big = { font: 'medium', size: 30, tracking: -0.03 }
	const head = side === 0
		? dot(t, left + 3, 39) + kicker('Side A', t, { x: left + 14 }) +
			text(year.total, { ...big, fill: t.fg, x: left - 1, y: 90 }) +
			text('contributions in the last year', { font: 'sans', size: 13, fill: t.muted, x: r(left + width(year.total, big) + 9), y: 90, max: 250 })
		: kicker('Side B', t, { x: left }) +
			[['Active days', `${year.active}`], ['Longest streak', `${year.streak} days`], ['Best day', `${year.best}`]].map(stat).join('')

	const from = r(-pitch)
	const to = r(weeks.length * pitch)
	const start = r(at(-1))
	const end = r(at(weeks.length))

	return shell(t, {
		label: side === 0 ? rollLabel : 'Side B of the piano roll, the second half of the year.',
		css: `
			.n,.v{transform-box:fill-box;animation-duration:${period}s;animation-iteration-count:infinite}
			.n{transform-origin:center}
			.v{transform-origin:50% 100%}
			.ph{animation:ph ${period}s linear infinite}
			${weeks.map((_, w) => (sums[first + w] ? `.w${w}{animation-name:w${w}}@keyframes w${w}{0%,${r(at(w) - 0.02)}%{opacity:0}${r(at(w))}%{opacity:1;transform:scale(1.5)}${r(at(w) + 2.2)}%{transform:scale(1)}90%{opacity:1}95%,100%{opacity:0}}` : '')).join('')}
			${Array.from({ length: 7 }, (_, d) => (keyHits(d).length ? `.k${d}{animation:k${d} ${period}s infinite}${pulseFrames(`k${d}`, keyHits(d), `fill:${t.raised}`, `fill:${t.accent}`, 1)}` : '')).join('')}
			@keyframes ph{0%,${r(start - 2)}%{transform:translateX(${from}px);opacity:0}${start}%{transform:translateX(${from}px);opacity:1}${end}%{transform:translateX(${to}px);opacity:1}${r(end + 2)}%,100%{transform:translateX(${to}px);opacity:0}}
			${side === 0 ? PING : ''}`,
		body:
			`<linearGradient id="g"><stop stop-color="${t.coral}" stop-opacity="0"/><stop offset="1" stop-color="${t.coral}" stop-opacity=".2"/></linearGradient>` +
			`<clipPath id="c"><rect x="${gx - 5}" y="100" width="${right - gx + 10}" height="${base - 98}"/></clipPath>` +
			head +
			kicker(`${stamp(weeks[0][0].date)} to ${stamp(weeks.at(-1).at(-1).date)}`, t, { x: right, anchor: 'end' }) +
			months +
			keys +
			text('WEEK', { font: 'mono', size: 8, tracking: 0.08, fill: t.faint, x: left, y: base }) +
			`<path stroke="${t.line}" d="M${gx} ${base + 0.5}H${right}"/>` +
			cells +
			stems +
			`<g clip-path="url(#c)"><g transform="translate(${gx} 0)"><g class="ph" opacity="0">` +
			`<rect x="-44" y="${gy - 5}" width="44" height="${base - gy + 5}" fill="url(#g)"/>` +
			`<path stroke="${t.coral}" stroke-width="1.5" stroke-linecap="round" d="M0 118V${base}"/>` +
			`<path fill="${t.coral}" d="M-4.5 111h9l-4.5 6z"/></g></g></g>`,
	})
}

const assets = {
	hero,
	marquee,
	work: (t) => section(t, { index: '01', title: 'Selected work', note: `${profile.projects.length} projects` }),
	path: (t) => section(t, { index: '02', title: 'Path', note: 'Now and how I got here' }),
	tempo: (t) => section(t, { index: '03', title: 'Tempo', note: 'A year, played as a track' }),
	offstage: (t) => section(t, { index: '04', title: 'Off the clock', note: 'Jardim Depressa' }),
	...Object.fromEntries(profile.projects.map((p) => [`card-${p.art}`, (t) => card(t, p)])),
	now,
	timeline,
	'band-info': bandInfo,
	'band-tab': bandTab,
	'roll-a': (t) => rollSide(t, 0),
	'roll-b': (t) => rollSide(t, 1),
}

rmSync(here('../assets'), { recursive: true, force: true })
mkdirSync(here('../assets'))
let bytes = 0
for (const [name, draw] of Object.entries(assets)) {
	for (const t of Object.values(themes)) {
		const out = draw(t)
		bytes += out.length
		writeFileSync(here(`../assets/${name}-${t.name}.svg`), out)
	}
}

const picture = (name, alt, size) =>
	`<picture><source media="(prefers-color-scheme: dark)" srcset="assets/${name}-dark.svg"><source media="(prefers-color-scheme: light)" srcset="assets/${name}-light.svg"><img src="assets/${name}-dark.svg" ${size} alt="${alt}"></picture>`
const full = (name, alt) => picture(name, alt, 'width="100%"')
const tile = (name, alt, href) => {
	const el = picture(name, alt, `width="${CARD_W}"`)
	return href ? `<a href="${href}">${el}</a>` : el
}
const grid = (tiles) => `<p align="center">\n${tiles.join('\n')}\n</p>`
const lede = profile.lede.map((line) => line.map(([s]) => s).join('')).join(' ')
const { career, band } = profile

const readme = `<!-- Generated by scripts/build.mjs from profile.config.mjs and contributions.json. Edit the config, or run npm run sync for a fresh calendar, then run npm run build. -->

${full('hero', `${profile.name}. ${profile.eyebrow.replace(/\s+·\s+/, ', ')}. ${lede}`)}
${full('marquee', `Stack: ${profile.stack.join(', ')}.`)}

${full('work', 'Selected work')}

${grid(profile.projects.map((p) => tile(`card-${p.art}`, `${p.title}. ${p.blurb.join(' ')}`, p.href)))}

${full('path', 'Path')}

${grid([
	tile('now', `Now: ${career.role}. ${career.facts.map(([key, value]) => `${key}: ${value}`).join('. ')}.`),
	tile('timeline', `${career.source}, ${career.span}: ${career.years.map((c) => `${c.year}, ${c.title} (${c.detail})`).join('. ')}.`),
])}

${full('tempo', 'Tempo')}

${grid([
	tile('roll-a', rollLabel),
	tile('roll-b', 'Side B of the piano roll, the second half of the year.'),
])}

${full('offstage', 'Off the clock')}

${grid([
	tile('band-info', `Jardim Depressa. ${band.line} ${band.detail} Releases: ${band.releases.join(', ')}.`, band.href),
	tile('band-tab', 'A bass tab in E standard tuning, scrolling past a playhead.', band.href),
])}

<p align="center">
${profile.links.map((l) => `<a href="${l.href}">${l.label}</a>`).join(' &nbsp;·&nbsp; ')}
</p>
`
writeFileSync(here('../README.md'), readme)

console.log(`${Object.keys(assets).length * 2} SVGs, ${(bytes / 1024).toFixed(0)} KB total, README.md written`)
