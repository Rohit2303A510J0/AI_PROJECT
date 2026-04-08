import { scanner } from './scanner.js'

describe('scanner', () => {
  test('scan should return tree and flatList', async () => {
    const result = await scanner.scan('./')
    expect(result).toHaveProperty('tree')
    expect(result).toHaveProperty('flatList')
  })
})
