import { diagrams } from './diagrams.js'

describe('diagrams', () => {
  test('generate should return dependency and architecture graphs', async () => {
    const files = [{ path: 'test.js' }]
    const result = await diagrams.generate('./', files)
    expect(result).toHaveProperty('dependency')
    expect(result).toHaveProperty('architecture')
  })
})
