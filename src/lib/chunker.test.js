import { chunker } from './chunker.js'

describe('chunker', () => {
  test('processFiles should return chunks', async () => {
    const files = [{ path: 'test.js', content: 'console.log("test")' }]
    const chunks = await chunker.processFiles(files)
    expect(Array.isArray(chunks)).toBe(true)
  })
})
