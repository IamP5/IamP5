// Saves the contribution calendar to contributions.json, which the build draws as a
// piano roll. Needs the gh CLI, signed in. Rerunning on the same day writes the same file.
import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { profile } from '../profile.config.mjs'
import { here } from './lib.mjs'

const query = `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{
	totalContributions weeks{contributionDays{date contributionCount}}}}}}`

const out = execFileSync('gh', ['api', 'graphql', '-f', `login=${profile.handle}`, '-f', `query=${query}`], { encoding: 'utf8' })
const calendar = JSON.parse(out).data.user.contributionsCollection.contributionCalendar
const weeks = calendar.weeks.map((week) => week.contributionDays.map((d) => [d.date, d.contributionCount]))

// One week a line, so a daily refresh changes one line of the diff.
writeFileSync(
	here('../contributions.json'),
	`{\n\t"login": "${profile.handle}",\n\t"total": ${calendar.totalContributions},\n\t"weeks": [\n${weeks.map((week) => `\t\t${JSON.stringify(week)}`).join(',\n')}\n\t]\n}\n`,
)
console.log(`${calendar.totalContributions} contributions over ${weeks.length} weeks saved to contributions.json`)
