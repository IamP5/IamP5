import { JD, brandPaths, r, text } from './lib.mjs'

// Each illustration returns { css, body } for a 400 by 132 box. The card clips what runs past it.
// Base attributes are the picture a reader with reduced motion sees.

const label = (str, t, o) => text(str, { font: 'mono', size: 8, fill: t.faint, ...o })

function specSync(t) {
	const cols = [76, 118, 160]
	const rows = [40, 62, 84]
	const values = [['204', '198', '211'], ['7.1', '7.4', '6.9'], ['450', '420', '480']]
	const docs = [{ y: 16 }, { y: 72 }]
	const lineY = (doc, line) => docs[doc].y + 19 + line * 8
	const traces = [
		{ row: 0, col: 1, doc: 0, line: 1 },
		{ row: 1, col: 2, doc: 1, line: 0 },
		{ row: 2, col: 0, doc: 1, line: 2 },
	]
	const widths = [70, 84, 58]

	const table =
		cols.map((x) => `<rect x="${x + 6}" y="24" width="22" height="4" rx="2" fill="${t.lineStrong}"/>`).join('') +
		rows.map((y) => `<rect x="28" y="${y + 4.5}" width="32" height="5" rx="2.5" fill="${t.lineStrong}"/>`).join('') +
		rows.map((y, ri) => cols.map((x, ci) =>
			`<rect x="${x}" y="${y}" width="34" height="14" rx="3" fill="${t.raised}"/>` +
			text(values[ri][ci], { font: 'mono', size: 8, fill: t.muted, x: x + 17, y: y + 10, anchor: 'middle' }),
		).join('')).join('')

	const sources = docs.map(({ y }) =>
		`<rect x="268" y="${y}" width="104" height="44" rx="6" fill="${t.card}" stroke="${t.line}"/>` +
		`<rect x="278" y="${y + 8}" width="30" height="4" rx="2" fill="${t.faint}"/>` +
		widths.map((w, i) => `<rect x="278" y="${y + 18 + i * 8}" width="${w}" height="3" rx="1.5" fill="${t.lineStrong}"/>`).join(''),
	).join('')

	const cycles = traces.map(({ row, col, doc, line }, i) => {
		const cy = rows[row] + 7
		const ly = lineY(doc, line) + 0.5
		const rest = i === 0 ? '' : ' opacity="0"'
		const delay = `style="animation-delay:${i * 3 - 9}s"`
		return (
			`<g class="on" ${delay}${rest}>` +
			`<rect x="${cols[col]}" y="${rows[row]}" width="34" height="14" rx="3" stroke="${t.accent}"/>` +
			`<circle cx="204" cy="${cy}" r="2" fill="${t.accent}"/></g>` +
			`<path class="draw" ${delay}${rest} pathLength="1" stroke-dasharray="1" stroke="${t.accent}" d="M204 ${cy}C238 ${cy} 238 ${ly} 272 ${ly}"/>` +
			`<rect class="cite" ${delay}${rest} x="278" y="${ly - 1.5}" width="${widths[line]}" height="3" rx="1.5" fill="${t.accent}"/>`
		)
	}).join('')

	return {
		css: `
			.on{animation:on 9s ease infinite}
			.draw{animation:draw 9s ease infinite}
			.cite{animation:cite 9s ease infinite}
			@keyframes on{0%{opacity:0}3%,28%{opacity:1}33%,100%{opacity:0}}
			@keyframes draw{0%,3%{stroke-dashoffset:1;opacity:0}4%{stroke-dashoffset:1;opacity:1}14%,28%{stroke-dashoffset:0;opacity:1}33%,100%{stroke-dashoffset:0;opacity:0}}
			@keyframes cite{0%,13%{opacity:0}16%,28%{opacity:1}33%,100%{opacity:0}}`,
		body: table + sources + cycles,
	}
}

function tubamp(t) {
	const names = ['GATE', 'DRIVE', 'NAM', 'CAB', 'EQ', 'VERB']
	const bw = 46
	const gap = 12
	const x0 = (400 - (names.length * bw + (names.length - 1) * gap)) / 2
	const bx = (i) => x0 + i * (bw + gap)
	const split = bx(2) + bw / 2
	const period = 40

	const wave = (shape) => {
		let d = ''
		for (let x = -period; x <= 400 + period; x += 2) d += `${d ? 'L' : 'M'}${x} ${r(96 - shape(Math.sin((2 * Math.PI * x) / period)))}`
		return d
	}
	const clean = wave((s) => 8 * s)
	const driven = wave((s) => (15 * Math.tanh(2.8 * s)) / Math.tanh(2.8))

	const wires = [...names, null].map((_, i) => {
		const from = i === 0 ? 12 : bx(i - 1) + bw
		const to = i === names.length ? 388 : bx(i)
		return (
			`<path stroke="${t.lineStrong}" d="M${from} 44H${to}"/>` +
			`<path class="lit" style="animation-delay:${r((i - 0.5) * 0.24 - 3.2)}s" opacity="0" stroke="${t.accent}" d="M${from} 44H${to}"/>`
		)
	}).join('')

	const blocks = names.map((name, i) => {
		const nam = name === 'NAM'
		return (
			`<rect x="${bx(i)}" y="30" width="${bw}" height="28" rx="7" fill="${t.raised}" stroke="${nam ? t.accent : t.line}"${nam ? ' stroke-opacity=".55"' : ''}/>` +
			`<rect class="lit" style="animation-delay:${r(i * 0.24 - 3.2)}s" opacity="0" x="${bx(i)}" y="30" width="${bw}" height="28" rx="7" stroke="${t.accent}"/>` +
			text(name, { font: 'monoMedium', size: 8, tracking: 0.06, fill: nam ? t.accent : t.muted, x: bx(i) + bw / 2, y: 47, anchor: 'middle' })
		)
	}).join('')

	return {
		css: `
			.lit{animation:lit 3.2s ease-out infinite}
			.w{animation:w 1s linear infinite}
			@keyframes lit{0%{opacity:0}6%{opacity:1}34%,100%{opacity:0}}
			@keyframes w{to{transform:translateX(-${period}px)}}`,
		body:
			`<clipPath id="in"><rect x="12" y="70" width="${split - 12}" height="52"/></clipPath>` +
			`<clipPath id="out"><rect x="${split}" y="70" width="${388 - split}" height="52"/></clipPath>` +
			wires + blocks +
			`<path stroke="${t.accent}" stroke-opacity=".5" stroke-dasharray="2 3" d="M${split} 58V120"/>` +
			`<g clip-path="url(#in)"><path class="w" stroke="${t.muted}" stroke-width="1.25" d="${clean}"/></g>` +
			`<g clip-path="url(#out)"><path class="w" stroke="${t.accent}" stroke-width="1.25" d="${driven}"/></g>`,
	}
}

function sandbox(t) {
	const agents = ['claude', 'codex', 'kiro']
	const boxes = agents.map((name, i) => {
		const x = 34 + i * 66
		return (
			`<rect x="${x}" y="46" width="56" height="44" rx="7" fill="${t.raised}" stroke="${t.line}"/>` +
			text('>_', { font: 'mono', size: 11, fill: t.muted, x: x + 10, y: 66 }) +
			label(name, t, { x: x + 10, y: 81 }) +
			`<circle class="blink" style="animation-delay:${-i * 0.7}s" cx="${x + 46}" cy="56" r="2" fill="${t.accent}"/>`
		)
	}).join('')

	const pill = (y, word, mark, color, cls) =>
		`<rect x="286" y="${y - 11}" width="92" height="22" rx="7" fill="${t.card}" stroke="${t.line}"/>` +
		(cls ? `<rect class="${cls}" opacity="0" x="286" y="${y - 11}" width="92" height="22" rx="7" stroke="${color}"/>` : '') +
		`<path stroke="${color}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="${mark}"/>` +
		text(word, { font: 'mono', size: 8.5, fill: t.muted, x: 312, y: y + 3 })

	return {
		css: `
			.blink{animation:blink 2.1s ease-in-out infinite}
			.pass{animation:pass 3.6s ease-in-out infinite}
			.deny{animation:deny 3.6s ease-in-out -1.8s infinite}
			.ok{animation:ok 3.6s ease infinite}
			.no{animation:ok 3.6s ease -2.45s infinite}
			@keyframes blink{50%{opacity:.25}}
			@keyframes pass{0%{transform:translateX(0);opacity:0}10%{opacity:1}58%{transform:translateX(49px);opacity:1}66%,100%{transform:translateX(49px);opacity:0}}
			@keyframes deny{0%{transform:translateX(0);opacity:0}10%{opacity:1}42%{transform:translateX(24px)}50%{transform:translateX(16px)}58%{transform:translateX(20px);opacity:1}70%,100%{transform:translateX(20px);opacity:0}}
			@keyframes ok{0%,56%{opacity:0}62%{opacity:1}90%,100%{opacity:0}}`,
		body:
			`<rect x="22" y="16" width="212" height="100" rx="10" stroke="${t.lineStrong}" stroke-dasharray="3 4"/>` +
			label('gVisor on Kubernetes', t, { x: 34, y: 34 }) +
			boxes +
			`<path stroke="${t.line}" stroke-dasharray="2 4" d="M234 46H286M234 92H262"/>` +
			`<path stroke="${t.lineStrong}" stroke-width="1.5" stroke-linecap="round" d="M262 14V37M262 55V118"/>` +
			`<path class="no" opacity="0" stroke="${t.coral}" stroke-width="1.5" stroke-linecap="round" d="M262 82V102"/>` +
			pill(46, 'allowlist', 'M297 46l3 3 6-6.5', t.accent, 'ok') +
			pill(92, 'internet', 'M298 88.5l7 7M305 88.5l-7 7', t.coral) +
			`<g transform="translate(234 46)"><rect class="pass" opacity="0" x="-3" y="-3" width="6" height="6" rx="1.5" fill="${t.accent}"/></g>` +
			`<g transform="translate(234 92)"><rect class="deny" opacity="0" x="-3" y="-3" width="6" height="6" rx="1.5" fill="${t.coral}"/></g>`,
	}
}

function jdLanding(t) {
	const bars = (xs, accentAt) => xs.map((x, i) =>
		`<g transform="translate(${x} 104)"><rect class="eq" style="animation-duration:${[0.9, 1.3, 0.7, 1.1, 0.8][i]}s;animation-delay:${-i * 0.37}s" x="0" y="-48" width="5" height="48" rx="2.5" fill="${i === accentAt ? t.accent : t.lineStrong}"/></g>`,
	).join('')

	return {
		css: `
			.eq{transform:scaleY(.6);animation:eq 1s ease-in-out infinite alternate}
			.p1{animation:p1 10s cubic-bezier(.65,0,.35,1) infinite}
			.p2{animation:p2 10s cubic-bezier(.65,0,.35,1) infinite}
			.th{animation:th 10s cubic-bezier(.65,0,.35,1) infinite}
			@keyframes eq{from{transform:scaleY(.22)}to{transform:scaleY(1)}}
			@keyframes p1{0%,12%{transform:translateY(112px)}26%,82%{transform:translateY(0)}94%,100%{transform:translateY(112px)}}
			@keyframes p2{0%,40%{transform:translateY(112px)}54%,82%{transform:translateY(0)}94%,100%{transform:translateY(112px)}}
			@keyframes th{0%,12%{transform:translateY(0)}26%,40%{transform:translateY(30px)}54%,82%{transform:translateY(60px)}94%,100%{transform:translateY(0)}}`,
		body:
			bars([38, 48, 58, 68, 78], 2) + bars([317, 327, 337, 347, 357], 2) +
			`<clipPath id="vp"><rect x="105" y="33" width="190" height="112"/></clipPath>` +
			`<rect x="104" y="16" width="192" height="140" rx="9" fill="${t.card}" stroke="${t.lineStrong}"/>` +
			[114, 121, 128].map((x) => `<circle cx="${x}" cy="24.5" r="1.8" fill="${t.faint}"/>`).join('') +
			`<g clip-path="url(#vp)">` +
			`<rect x="105" y="33" width="190" height="112" fill="${JD.cream}"/>` +
			`<g transform="translate(176 56) scale(.046)" fill="${JD.black}">${brandPaths('monograma')}</g>` +
			`<g class="p1" style="transform:translateY(112px)"><rect x="105" y="33" width="190" height="112" fill="${JD.black}"/>` +
			`<rect x="119" y="50" width="74" height="8" rx="2" fill="${JD.cream}"/>` +
			`<rect x="119" y="66" width="120" height="3.5" rx="1.75" fill="${JD.cream}" opacity=".45"/>` +
			`<rect x="119" y="75" width="96" height="3.5" rx="1.75" fill="${JD.cream}" opacity=".45"/>` +
			`<rect x="119" y="92" width="40" height="13" rx="6.5" fill="${JD.coral}"/></g>` +
			`<g class="p2" style="transform:translateY(112px)"><rect x="105" y="33" width="190" height="112" fill="${JD.blue}"/>` +
			[52, 72, 92].map((y, i) =>
				`<rect x="119" y="${y}" width="${[52, 64, 44][i]}" height="5" rx="2.5" fill="${JD.black}"/>` +
				`<rect x="245" y="${y - 2}" width="34" height="9" rx="4.5" stroke="${JD.black}"/>` +
				`<path stroke="${JD.black}" stroke-opacity=".3" d="M119 ${y + 12}H279"/>`).join('') +
			`</g>` +
			`<g transform="translate(0 38)"><rect class="th" x="288.5" y="0" width="2.5" height="24" rx="1.25" fill="${JD.black}" opacity=".45"/></g>` +
			`</g>` +
			`<path stroke="${t.lineStrong}" d="M104 32.5H296"/>`,
	}
}

function swarm(t) {
	const lanes = [34, 66, 98]
	const hex = (cx, cy, s) => Array.from({ length: 6 }, (_, i) => {
		const a = (Math.PI / 3) * i + Math.PI / 6
		return `${r(cx + s * Math.cos(a))} ${r(cy + s * Math.sin(a))}`
	}).join(' ')
	const cell = (y, cls) =>
		`<polygon points="${hex(328, y, 14)}" stroke="${t.lineStrong}"/>` +
		`<polygon class="${cls}" fill-opacity=".9" points="${hex(328, y, 10)}" fill="${t.accent}"/>`
	const still = { ra: 'transform:translateX(236px)', rb: 'transform:translateX(96px);opacity:.4', rc: 'transform:translate(236px,-32px)' }
	const rover = (y, cls) =>
		`<g transform="translate(66 ${y})"><g class="${cls}" style="${still[cls]}">` +
		`<rect x="-8" y="-6" width="16" height="9" rx="3" fill="${cls === 'rb' ? t.coral : t.fg}"/>` +
		`<circle cx="-4.5" cy="4.5" r="2" fill="${cls === 'rb' ? t.coral : t.fg}"/><circle cx="4.5" cy="4.5" r="2" fill="${cls === 'rb' ? t.coral : t.fg}"/>` +
		`<path stroke="${cls === 'rb' ? t.coral : t.fg}" stroke-linecap="round" d="M4 -6V-10"/></g></g>`

	return {
		css: `
			.ra{animation:ra 9s ease-in-out infinite}
			.rb{animation:rb 9s ease-in-out infinite}
			.rc{animation:rc 9s ease-in-out infinite}
			.c1{animation:c1 9s ease infinite}
			.c2{animation:c2 9s ease infinite}
			.lost{animation:lost 9s ease infinite}
			.arc{animation:arc 9s ease infinite}
			@keyframes ra{0%{transform:translateX(0);opacity:0}4%{opacity:1}30%{transform:translateX(236px)}90%{transform:translateX(236px);opacity:1}96%,100%{transform:translateX(236px);opacity:0}}
			@keyframes rb{0%{transform:translateX(0);opacity:0}4%{opacity:1}13%{transform:translateX(96px);opacity:1}16%{opacity:.25}19%{opacity:1}22%{opacity:.25}25%{opacity:1}30%,90%{transform:translateX(96px);opacity:.4}96%,100%{transform:translateX(96px);opacity:0}}
			@keyframes rc{0%{transform:translate(0,0);opacity:0}4%{opacity:1}30%,46%{transform:translate(236px,0)}60%{transform:translate(236px,-32px)}90%{transform:translate(236px,-32px);opacity:1}96%,100%{transform:translate(236px,-32px);opacity:0}}
			@keyframes c1{0%,30%{fill-opacity:0}34%,90%{fill-opacity:.9}96%,100%{fill-opacity:0}}
			@keyframes c2{0%,60%{fill-opacity:0}64%,90%{fill-opacity:.9}96%,100%{fill-opacity:0}}
			@keyframes lost{0%,15%{opacity:0}19%,90%{opacity:1}96%,100%{opacity:0}}
			@keyframes arc{0%,31%{stroke-dashoffset:1;opacity:0}32%{stroke-dashoffset:1;opacity:1}44%,62%{stroke-dashoffset:0;opacity:1}68%,100%{stroke-dashoffset:0;opacity:0}}`,
		body:
			`<rect x="24" y="18" width="30" height="96" rx="9" fill="${t.raised}" stroke="${t.line}"/>` +
			lanes.map((y) => `<circle cx="39" cy="${y}" r="2" fill="${t.faint}"/><path stroke="${t.line}" stroke-dasharray="2 4" d="M54 ${y}H312"/>`).join('') +
			cell(lanes[0], 'c1') + cell(lanes[1], 'c2') + cell(lanes[2], 'c1') +
			`<path class="arc" opacity="0" pathLength="1" stroke-dasharray="1" stroke="${t.accent}" d="M162 74C200 116 262 122 296 104"/>` +
			`<g class="lost">${text('rover-2 lost', { font: 'mono', size: 8, fill: t.coral, x: 162, y: 54, anchor: 'middle' })}</g>` +
			rover(lanes[0], 'ra') + rover(lanes[1], 'rb') + rover(lanes[2], 'rc'),
	}
}

function claudio(t) {
	const bots = [
		{ name: 'news', state: 'idle' },
		{ name: 'engineer' },
		{ name: 'maker', state: 'routine' },
	]
	const rows = bots.map(({ name, state }, i) => {
		const y = 64 + i * 18
		const right = state
			? label(state, t, { x: 356, y, anchor: 'end' })
			: `<g class="run">${text('running', { font: 'mono', size: 8, fill: t.accent, x: 356, y, anchor: 'end' })}</g>` +
				`<g class="held" opacity="0">${text('held', { font: 'mono', size: 8, fill: t.coral, x: 356, y, anchor: 'end' })}</g>`
		return (
			`<circle class="blink" style="animation-delay:${-i * 0.6}s" cx="251" cy="${y - 3}" r="2.5" fill="${state === 'idle' ? t.faint : t.accent}"/>` +
			text(name, { font: 'mono', size: 9, fill: t.muted, x: 261, y }) + right
		)
	}).join('')

	return {
		css: `
			.blink{animation:blink 2.4s ease-in-out infinite}
			.b1{animation:b1 9s ease infinite}
			.b2{animation:b2 9s ease infinite}
			.ask{animation:ask 9s ease infinite}
			.tap{animation:tap 9s ease-out infinite}
			.yes{animation:yes 9s ease infinite}
			.held{animation:held 9s step-end infinite}
			.run{animation:run 9s step-end infinite}
			.flow{animation:flow 1s linear infinite}
			@keyframes blink{50%{opacity:.3}}
			@keyframes b1{0%,4%{opacity:0;transform:translateY(6px)}9%,90%{opacity:1;transform:translateY(0)}95%,100%{opacity:0;transform:translateY(0)}}
			@keyframes b2{0%,14%{opacity:0;transform:translateY(6px)}19%,90%{opacity:1;transform:translateY(0)}95%,100%{opacity:0;transform:translateY(0)}}
			@keyframes ask{0%,26%{opacity:0;transform:translateY(6px)}32%,90%{opacity:1;transform:translateY(0)}95%,100%{opacity:0;transform:translateY(0)}}
			@keyframes tap{0%,47%{transform:scale(.4);opacity:0}49%{transform:scale(.6);opacity:.9}60%,100%{transform:scale(2.6);opacity:0}}
			@keyframes yes{0%,51%{opacity:0}55%,90%{opacity:1}95%,100%{opacity:0}}
			@keyframes held{0%{opacity:0}30%{opacity:1}53%,100%{opacity:0}}
			@keyframes run{0%{opacity:1}30%{opacity:0}53%,100%{opacity:1}}
			@keyframes flow{to{stroke-dashoffset:-14}}`,
		body:
			`<rect x="44" y="14" width="100" height="150" rx="16" fill="${t.card}" stroke="${t.lineStrong}"/>` +
			`<rect x="82" y="21" width="24" height="5" rx="2.5" fill="${t.lineStrong}"/>` +
			`<rect class="b1" x="54" y="36" width="58" height="14" rx="7" fill="${t.raised}"/>` +
			`<rect class="b2" x="84" y="55" width="50" height="14" rx="7" fill="${t.accent}" fill-opacity=".35"/>` +
			`<g class="ask">` +
			`<rect x="54" y="76" width="80" height="46" rx="8" fill="${t.raised}" stroke="${t.line}"/>` +
			text('git push main', { font: 'mono', size: 7.5, fill: t.muted, x: 62, y: 92 }) +
			`<rect x="62" y="101" width="30" height="14" rx="4.5" stroke="${t.lineStrong}"/>` +
			text('Deny', { font: 'mono', size: 7, fill: t.muted, x: 77, y: 110.5, anchor: 'middle' }) +
			`<rect x="96" y="101" width="30" height="14" rx="4.5" fill="${t.accent}"/>` +
			text('Allow', { font: 'monoMedium', size: 7, fill: t.onAccent, x: 111, y: 110.5, anchor: 'middle' }) +
			`</g>` +
			`<rect class="yes" opacity="0" x="54" y="76" width="80" height="46" rx="8" stroke="${t.accent}"/>` +
			`<g transform="translate(111 108)"><circle class="tap" opacity="0" r="7" stroke="${t.fg}" stroke-width="1.5"/></g>` +
			`<path class="flow" stroke="${t.faint}" stroke-dasharray="3 4" d="M150 68H230"/>` +
			label('WebSocket', t, { x: 190, y: 60, anchor: 'middle' }) +
			`<rect x="236" y="22" width="132" height="92" rx="9" fill="${t.card}" stroke="${t.lineStrong}"/>` +
			label('bridge on your Mac', t, { x: 248, y: 39 }) +
			`<path stroke="${t.line}" d="M236 47.5H368"/>` +
			rows,
	}
}

export const art = { specSync, tubamp, sandbox, jdLanding, swarm, claudio }
