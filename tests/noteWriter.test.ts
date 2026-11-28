import { afterEach, describe, expect, it } from 'vitest'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { createNoteAt } from '../src/main/noteWriter'

const dirs: string[] = []
async function temp(): Promise<string> {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'lumina-nw-test-'))
  dirs.push(dir)
  return dir
}
afterEach(async () => {
  await Promise.all(dirs.splice(0).map((d) => fs.rm(d, { recursive: true, force: true })))
})

describe('Vault saves', () => {
  it('creates collision-safe notes concurrently and preserves self-write callbacks', async () => {
    const root = await temp()
    const marked: string[] = []
    const results = await Promise.all(['one', 'two'].map((text) => createNoteAt(root, 'Inbox/Note', text, (p) => marked.push(p))))
    expect(results.every((r) => r.ok)).toBe(true)
    expect(new Set(results.map((r) => r.data)).size).toBe(2)
    const texts = await Promise.all(results.map((r) => fs.readFile(path.join(root, r.data!), 'utf8')))
    expect(texts.sort()).toEqual(['one', 'two'])
    expect(marked.length).toBeGreaterThanOrEqual(2)
  })
  it('refuses a path escaping the vault', async () => {
    const result = await createNoteAt(await temp(), '../outside', 'secret')
    expect(result.ok).toBe(false)
  })
})
