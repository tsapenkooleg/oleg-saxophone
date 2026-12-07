import { readFile, writeFile } from 'node:fs/promises'
import { createElement, StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { createServer } from 'vite'

const output = new URL('../dist/index.html', import.meta.url)
const template = await readFile(output, 'utf8')
const emptyRoot = '<div id="root"></div>'
if (!template.includes(emptyRoot)) throw new Error('Empty React root missing from the built HTML')

const vite = await createServer({
  configFile: false,
  esbuild: { jsx: 'automatic' },
  server: { middlewareMode: true, ws: false },
  ssr: { noExternal: ['gsap'] },
})
try {
  const { default: App } = await vite.ssrLoadModule('/src/App.tsx')
  const markup = renderToString(createElement(StrictMode, null, createElement(App)))
  await writeFile(output, template.replace(emptyRoot, () => `<div id="root">${markup}</div>`))
} finally {
  await vite.close()
}
