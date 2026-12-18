import fs from 'node:fs'
// Keep the generation entry compatible without restoring an obsolete dashboard.
fs.writeFileSync('src/components/DailyDashboard.tsx',"// Generated entry; implementation lives in DailyWorkspace.tsx.\nexport { DailyDashboard } from './DailyWorkspace'\n",'utf8')
console.log('Daily dashboard entry updated; edit src/components/DailyWorkspace.tsx for layout.')
