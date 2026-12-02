import { existsSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const gitPath = resolve(projectRoot, '.git')

if (!existsSync(gitPath)) {
  process.stdout.write(
    'Git hooks are not installed because this project has not been initialized as a Git repository.\n'
  )
  process.exit(0)
}

const result = spawnSync('corepack', ['pnpm', 'exec', 'husky'], {
  cwd: projectRoot,
  stdio: 'inherit',
  shell: process.platform === 'win32',
})

if (result.error) {
  console.error(`Unable to install Git hooks: ${result.error.message}`)
  process.exit(1)
}

process.exit(result.status ?? 1)
