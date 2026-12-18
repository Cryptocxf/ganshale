const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')
const assert = require('node:assert/strict')
const asar = require('@electron/asar')

const directory = path.resolve(process.argv[2])
const version = require('../package.json').version
const archive = path.join(directory, 'win-unpacked/resources/app.asar')
const files = asar.listPackage(archive)
const privatePaths = files.filter(file => /(?:^|[/\\])(?:\.private|\.env(?:\..*)?|\.codex-attachments|skills|__pycache__|mail-account\.enc|llm-profile\.enc|llm-api-key\.enc)(?:[/\\]|$)/i.test(file))
assert.deepEqual(privatePaths, [], 'Private files must not be packaged')
assert.equal(JSON.parse(asar.extractFile(archive, 'package.json')).version, version)
for (const file of files.filter(file => /^[/\\](?:electron[/\\].*\.cjs|dist[/\\]assets[/\\].*\.js)$/.test(file))) {
  const name = file.replace(/^[/\\]/, '')
  const content = asar.extractFile(archive, name).toString('utf8')
  assert.ok(!/(?:gh[pousr]_[A-Za-z0-9]{20,}|sk-[A-Za-z0-9]{20,}|-----BEGIN [A-Z ]*PRIVATE KEY-----)/.test(content), 'Credential-like literal found in ' + name)
  assert.equal(crypto.createHash('sha256').update(content).digest('hex'), crypto.createHash('sha256').update(fs.readFileSync(path.resolve(name))).digest('hex'), 'Packaged file must match reviewed source: ' + name)
}
for (const asset of ['work-city-editable-monument-v10.png', 'work-city-month-island-v1.png', 'work-city-month-buildings-v3.png', 'work-city-theme-textures-v1.png']) {
  assert.ok(files.includes('/dist/' + asset) || files.includes('\\dist\\' + asset), 'Missing city asset: ' + asset)
}
const update = fs.readFileSync(path.join(directory, 'latest.yml'), 'utf8')
assert.ok(update.includes('version: ' + version))
// GitHub publish uses electron-builder's ASCII-safe asset name in latest.yml.
const exe = update.match(/^path: (.+)$/m)?.[1].trim()
assert.ok(exe && path.basename(exe) === exe && exe.endsWith('.exe'))
assert.ok(fs.existsSync(path.join(directory, exe)))
assert.ok(fs.existsSync(path.join(directory, exe + '.blockmap')))
const digest = crypto.createHash('sha512').update(fs.readFileSync(path.join(directory, exe))).digest('base64')
assert.ok(update.includes(digest), 'latest.yml SHA512 must match the installer')
assert.ok(update.includes(encodeURI(exe)) || update.includes(exe), 'Updater must reference the exact installer name')
console.log('PASS: package version, source integrity, required artwork, private-file exclusion, credential literal scan, blockmap and latest.yml SHA512.', files.length, 'archive entries')
