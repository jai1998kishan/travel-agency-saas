import { readdir, readFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const assetsDirectory = resolve(dirname(fileURLToPath(import.meta.url)), '../frontend/dist/assets')
const assetNames = await readdir(assetsDirectory)
const scripts = assetNames.filter((name) => name.endsWith('.js'))
const forbiddenMarkers = [
  'ReactQueryDevtools',
  'TanStackRouterDevtools',
  '@tanstack/react-query-devtools',
  '@tanstack/react-router-devtools',
]
const violations = []

for (const script of scripts) {
  const contents = await readFile(resolve(assetsDirectory, script), 'utf8')
  for (const marker of forbiddenMarkers) {
    if (contents.includes(marker)) violations.push(`${script} contains ${marker}`)
  }
}

if (violations.length) {
  console.error(violations.join('\n'))
  process.exitCode = 1
} else {
  process.stdout.write('Production assets exclude TanStack debugging tools.\n')
}
