import { readFile, readdir, mkdir, writeFile } from 'node:fs/promises'
const lock = JSON.parse(await readFile('package-lock.json', 'utf8'))
const notices = []
for (const [path, pkg] of Object.entries(lock.packages)) {
  if (!path || pkg.dev) continue
  const file = (await readdir(path)).find((f) => /^license(\.md|\.txt)?$/i.test(f))
  if (!file) throw new Error('Check license for ' + path)
  const license = await readFile(path + '/' + file, 'utf8')
  notices.push(path.slice(13) + ' ' + pkg.version + '\n\n' + license)
}
await mkdir('public', { recursive: true })
await writeFile('public/NOTICES.txt', notices.join('\n\n==================================\n\n'))
