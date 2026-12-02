// Everything the README says lives here. Edit, then run `npm run build`.
// A line that does not fit its box fails the build with the measured width.

const repo = (name) => `https://github.com/IamP5/${name}`

export const profile = {
	handle: 'IamP5',
	name: 'Bruno Dominicheli',
	eyebrow: 'Fullstack Software Engineer  ·  São Paulo, Brazil',
	// [text, 1] marks the words drawn in the foreground color.
	lede: [
		[['I build '], ['product software', 1], [' and the tools that run '], ['AI coding agents', 1], ['.']],
		[['Fullstack engineer at '], ['Bradesco', 1], ['. Bass player in '], ['Jardim Depressa', 1], ['.']],
	],
	now: ['spec-sync', 'tubamp', 'sandbox-poc'],
	stack: [
		'TypeScript', 'Angular', 'React', 'Next.js', 'Java', 'Spring Boot', 'Go', 'Python',
		'Rust', 'C++', 'Swift', 'Kubernetes', 'Terraform', 'Neo4j', 'NATS', 'GSAP',
	],
	projects: [
		{
			art: 'specSync',
			title: 'spec-sync',
			href: repo('spec-sync'),
			blurb: ['AI research assistant for automotive market analysis.', 'Every spec it compares links back to its source.'],
			tags: ['Angular', 'Spring Boot', 'Mastra', 'Neo4j'],
		},
		{
			art: 'tubamp',
			title: 'tubamp',
			href: repo('tubamp'),
			blurb: ['Logic Pro amp plugin that runs Neural Amp Modeler', 'captures and cab IRs, with a React editor inside.'],
			tags: ['C++', 'JUCE', 'DSP', 'React'],
		},
		{
			art: 'sandbox',
			title: 'sandbox-poc',
			href: repo('sandbox-poc'),
			blurb: ['Runs Claude Code, Copilot, Codex, and Kiro as live', 'sessions in gVisor sandboxes with egress allowlists.'],
			tags: ['Kubernetes', 'gVisor', 'Python'],
		},
		{
			art: 'jdLanding',
			title: 'jd-landing-demo',
			href: repo('jd-landing-demo'),
			blurb: ['Scroll-driven landing page for Jardim Depressa, with', 'one frame loop and audio-reactive previews.'],
			tags: ['Next.js', 'GSAP', 'Lenis', 'Motion'],
		},
		{
			art: 'swarm',
			title: 'SwarmBuild',
			href: repo('fiap-gs-space-connect'),
			blurb: ['A rover swarm that builds a lunar habitat and', 'reassigns the tasks of a rover that fails.'],
			tags: ['Go', 'NATS', 'CRDT', 'React Three Fiber'],
		},
		{
			art: 'claudio',
			title: 'ClaudioBot',
			href: repo('claudio-bot'),
			blurb: ['Self-hosted personal bots on Claude Code, with memory,', 'routines, and an iPhone app that approves risky calls.'],
			tags: ['Bun', 'SwiftUI', 'Claude Agent SDK'],
		},
	],
	career: {
		role: 'Fullstack Software Engineer',
		facts: [
			['Company', 'Bradesco'],
			['Studying', 'FIAP'],
			['Based in', 'São Paulo, Brazil'],
			['Focus', 'Product software, agent tooling'],
		],
		// The timeline is read off the public repositories, one line per year.
		source: 'Public commits',
		span: '2021 to 2026',
		years: [
			{ year: '2021', title: 'Web and mobile', detail: 'React, React Native, Angular' },
			{ year: '2022', title: 'Architecture', detail: 'NestJS, Go, gRPC, hexagonal' },
			{ year: '2023', title: 'Systems and 3D', detail: 'Rust, Three.js, Angular signals' },
			{ year: '2024', title: 'FIAP', detail: 'Coursework in web and Python' },
			{ year: '2025', title: 'Java and cloud', detail: 'Spring Boot, Azure' },
			{ year: '2026', title: 'Agents and audio', detail: 'Agent sandboxes, Mastra, JUCE' },
		],
	},
	band: {
		href: 'https://jd-landing-demo.vercel.app',
		line: 'Bass in a São Paulo alternative rock quartet.',
		detail: 'Post-punk, psychedelia, and shoegaze. Formed in 2022.',
		releases: ['EP «JD.» · 2024', 'Em Seu Lugar · 2026', 'Diabo · 2026'],
		// One bar of eight slots. `string` counts from the top line of the tab: 0 is G, 3 is E.
		riff: [
			{ slot: 0, string: 3, fret: '0' },
			{ slot: 1, string: 3, fret: '0' },
			{ slot: 2, string: 3, fret: '3' },
			{ slot: 3, string: 2, fret: '2' },
			{ slot: 4, string: 2, fret: '5' },
			{ slot: 5, string: 1, fret: '2' },
			{ slot: 6, string: 0, fret: '4' },
			{ slot: 7, string: 2, fret: '5' },
		],
	},
	links: [
		{ label: 'Email', href: 'mailto:brunogabrielsd@hotmail.com' },
		{ label: 'Jardim Depressa on Spotify', href: 'https://open.spotify.com/artist/7ip9XxRZdSEORKwzpUarZK' },
		{ label: 'Instagram', href: 'https://www.instagram.com/jardimdepressa/' },
		{ label: 'YouTube', href: 'https://youtube.com/@jardimdepressa' },
	],
}
