import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

describe('persona import boundaries', () => {
  it('passes the repository boundary checker', () => {
    const result = execFileSync(
      process.execPath,
      [
        resolve(
          dirname(fileURLToPath(import.meta.url)),
          '../../scripts/check-persona-boundaries.mjs'
        ),
      ],
      { encoding: 'utf8' }
    )
    expect(result).toContain('Persona import boundaries are valid.')
  })
})
