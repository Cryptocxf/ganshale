// Isolated renderer check; never opens or modifies the client's profile.
const { app, BrowserWindow } = require('electron')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const assert = require('node:assert/strict')
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'export-layout-'))
app.setPath('userData', profile)
app.disableHardwareAcceleration()
app.whenReady().then(async () => {
  const win = new BrowserWindow({ show: false, width: 1700, height: 1000,
    webPreferences: { offscreen: true, backgroundThrottling: false } })
  const run = code => win.webContents.executeJavaScript(code)
  const wait = async code => {
    for (let n = 0; n < 100; n++) {
      if (await run(code)) return
      await new Promise(resolve => setTimeout(resolve, 100))
    }
    throw Error('Timed out: ' + code)
  }
  await win.loadFile(path.resolve('dist/index.html'))
  await wait("!!document.querySelector('button[aria-label=导出]')")
  await run("document.querySelector('button[aria-label=导出]').click()")
  await wait("!!document.querySelector('.export-settings-grid')")
  const measure = () => run(`(() => {
    const cards = [...document.querySelectorAll('.export-settings-grid>.gs-card')]
    return cards.slice(0, 2).map(card => {
      const rect = card.getBoundingClientRect()
      const example = card.querySelector('.export-card-example').getBoundingClientRect()
      const actions = card.querySelector('.export-card-actions').getBoundingClientRect()
      return {height:rect.height,top:rect.top,width:rect.width,gap:actions.top-example.bottom,
        clipped:actions.bottom>rect.bottom,overflow:card.scrollWidth>card.clientWidth+1}
    })
  })()`)
  const desktop = await measure()
  assert.ok(Math.abs(desktop[0].height - desktop[1].height) < 2)
  assert.ok(Math.abs(desktop[0].top - desktop[1].top) < 2)
  for (const card of desktop) {
    assert.ok(card.gap < 65, 'Actions should sit near the example, not across a blank panel')
    assert.ok(!card.clipped && !card.overflow)
  }
  await new Promise(resolve => setTimeout(resolve, 500))
  fs.writeFileSync(path.join(profile, 'desktop.png'), (await win.webContents.capturePage()).toPNG())
  win.setContentSize(480, 900)
  await new Promise(resolve => setTimeout(resolve, 300))
  const narrow = await measure()
  assert.ok(narrow[1].top > narrow[0].top)
  for (const card of narrow) assert.ok(!card.clipped && !card.overflow)
  fs.writeFileSync(path.join(profile, 'narrow.png'), (await win.webContents.capturePage()).toPNG())
  console.log('PASS: compact equal-height desktop cards, nearby actions, stacked narrow cards; no clipping.', JSON.stringify(desktop), profile)
  app.exit(0)
}).catch(error => { console.error(error); app.exit(1) })
