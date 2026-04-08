import { metrics } from './metrics.js'

describe('metrics', () => {
  test('calculateHealthScore should return 100 for perfect project', () => {
    const perfectResults = {
      codeQuality: { duplicateCode: 0, avgComplexity: 5 },
      structure: { deadCode: 0 },
      dependencies: { vulnerable: 0, outdated: 0 },
      testing: { coverage: 100 },
      documentation: { readmeScore: 100 }
    }
    expect(metrics.calculateHealthScore(perfectResults)).toBe(100)
  })

  test('calculateHealthScore should penalize low coverage', () => {
    const poorResults = {
      codeQuality: { duplicateCode: 0, avgComplexity: 5 },
      structure: { deadCode: 0 },
      dependencies: { vulnerable: 0, outdated: 0 },
      testing: { coverage: 0 },
      documentation: { readmeScore: 100 }
    }
    expect(metrics.calculateHealthScore(poorResults)).toBeLessThan(100)
  })
})
