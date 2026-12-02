import { readdir, readFile } from 'node:fs/promises'
import { dirname, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'frontend', 'src')
const personas = new Set(['platform', 'agency', 'customer'])
const importPattern =
  /\b(?:import|export)\s+(?:[^'"]*?\s+from\s+)?['"]([^'"]+)['"]|\bimport\s*\(\s*['"]([^'"]+)['"]|\brequire\s*\(\s*['"]([^'"]+)['"]/g
const violations = []

async function visit(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  for (const entry of entries) {
    const path = resolve(directory, entry.name)
    if (entry.isDirectory()) {
      await visit(path)
      continue
    }
    if (!/\.(?:ts|tsx)$/.test(entry.name)) continue
    const file = relative(root, path)
    const sourcePersona = file.split(sep)[0]
    if (!personas.has(sourcePersona)) continue
    const text = await readFile(path, 'utf8')
    for (const match of text.matchAll(importPattern)) {
      const specifier = match[1] ?? match[2] ?? match[3]
      let targetPersona
      if (specifier.startsWith('@/')) {
        targetPersona = specifier.slice(2).split('/')[0]
      } else if (specifier.startsWith('.')) {
        const target = resolve(dirname(path), specifier)
        const fromRoot = relative(root, target).split(sep)
        targetPersona = fromRoot[0]
      }
      if (personas.has(targetPersona) && targetPersona !== sourcePersona) {
        violations.push(`${file} imports ${specifier} from the ${targetPersona} persona`)
      }
    }
  }
}

await visit(root)
if (violations.length) {
  console.error(violations.join('\n'))
  process.exitCode = 1
} else {
  process.stdout.write('Persona import boundaries are valid.\n')
}
