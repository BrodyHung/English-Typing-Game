// Keep the development inspector out of the game bundle.
import { build } from 'vite'
import { mkdir, writeFile, readFile } from 'node:fs/promises'
import react from '@vitejs/plugin-react'
const notices = await readFile('public/NOTICES.txt', 'utf8')
await mkdir('offline', { recursive: true })
for (const [page, entry, name] of [
  ['index', 'main', 'TYPEBOUND'],
  ['preview', 'preview', 'Art-Preview'],
]) {
  const output = await build({
    configFile: false,
    plugins: [react()],
    base: './',
    build: {
      write: false,
      assetsInlineLimit: 12000000,
      cssCodeSplit: false,
      modulePreload: false,
      rollupOptions: { input: page + '.html', output: { inlineDynamicImports: true, format: 'iife' } },
      chunkSizeWarningLimit: 12000,
    },
  })
  const pieces = output.output
  const css = pieces.find((f) => f.fileName.endsWith('.css')).source
  const script = pieces.find((f) => f.type === 'chunk').code
  const html = (await readFile(page + '.html', 'utf8')).replace(
    '<script type="module" src="/src/' + entry + '.tsx"></script>',
    () =>
      '<style>' + css + '</style><script>' + script.replace(/<\/script/gi, '<\\/script') + '</script>',
  )
  const dest = 'offline/' + name + '.html'
  await writeFile(dest, html + '\n<!--\n' + notices + '\n-->\n')
  console.log('Wrote ' + dest)
}
