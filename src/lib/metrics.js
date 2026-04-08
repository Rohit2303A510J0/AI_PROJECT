import fs from 'node:fs/promises'
import path from 'node:path'
import { exec } from 'node:child_process'
import util from 'node:util'

const execPromise = util.promisify(exec)

export const metrics = {
  async analyze(folderPath, files) {
    const results = this.initResults()
    try {
      // 1. Universal File Filtering (Include almost everything that looks like code/text)
      const codeFiles = files.filter(f => f.path.match(/\.(js|jsx|ts|tsx|py|go|rs|cpp|c|cs|java|php|rb|html|css|scss|sh|bash|sql|yaml|yml|json|md|xml|kt|swift|m|h|lua|pl|pm|r|dart)$/))
      const fileContents = await this.getFileContents(codeFiles)
      
      results.basicStats.totalLoC = fileContents.reduce((sum, f) => sum + (f.content?.split('\n').length || 0), 0)
      results.basicStats.fileCount = files.length

      // 2. Multi-category Analysis
      this.analyzeCodeQuality(results, codeFiles, fileContents)
      this.analyzeStructure(results, folderPath, files, fileContents)
      await this.analyzeDependencies(results, folderPath, fileContents).catch(() => {})
      await this.analyzeEvolution(results, folderPath).catch(() => {})
      await this.analyzeCompleteness(results, folderPath).catch(() => {})
      this.analyzeRobustness(results, fileContents)
      this.analyzeScalability(results, files, fileContents)
      this.analyzeUsability(results, folderPath, files)
      
      // 3. New: Security Pitfalls Analysis (Universal)
      this.analyzeSecurityPitfalls(results, fileContents)
      
      // 4. Git (Separate section)
      await this.analyzeGit(results, folderPath).catch(() => {})

      // Final Score Calculation
      results.healthStatus.score = this.calculateUniversalHealthScore(results)
      results.healthStatus.label = this.getHealthLabel(results.healthStatus.score)
      
      return results
    } catch (error) {
      console.error('Metrics analysis error:', error)
      return results
    }
  },

  initResults() {
    return {
      basicStats: { totalLoC: 0, fileCount: 0 },
      codeQuality: { avgComplexity: 0, maxComplexity: 0, duplicateCode: 0, commentRatio: 0, styleConsistency: 100 },
      structure: { orgClarity: 0, deadCode: 0, couplingScore: 0, directoryDepth: 0 },
      dependencies: { freshness: 100, safety: 100, footprint: 0, outdated: 0, vulnerable: 0 },
      evolution: { recency: 'Unknown', frequency: 0, stability: 100, maintainability: 0 },
      completeness: { readme: false, instructions: false, config: false, license: false, score: 0 },
      robustness: { errorHandling: 0, inputValidation: 0, logging: 0 },
      scalability: { modularity: 0, separationOfConcerns: 0, extensibility: 0 },
      usability: { setupEase: 0, entryPoints: [], folderClarity: 0 },
      security: { secrets: 0, dangerousFns: 0, secureScore: 100, issues: [] },
      git: { isRepo: false, recentCommits: [], uncommittedChanges: 0, messageQuality: 0 },
      healthStatus: { score: 0, label: 'Unknown' }
    }
  },

  async getFileContents(codeFiles) {
    return Promise.all(codeFiles.map(async file => {
      try {
        const content = await fs.readFile(file.path, 'utf-8')
        return { path: file.path, content }
      } catch (e) {
        return { path: file.path, content: '' }
      }
    }))
  },

  analyzeCodeQuality(results, codeFiles, fileContents) {
    let totalComplexity = 0, totalComments = 0, totalLines = 0
    let spaceIndent = 0, tabIndent = 0

    fileContents.forEach(({ content }) => {
      if (!content) return
      const lines = content.split('\n')
      totalLines += lines.length
      
      // Complexity heuristic: branch keywords across languages
      const comp = (content.match(/\b(if|for|while|switch|&&|\|\||catch|case|elif|elseif|match)\b/g) || []).length + 1
      totalComplexity += comp
      results.codeQuality.maxComplexity = Math.max(results.codeQuality.maxComplexity, comp)

      // Multi-language comments
      const singleLine = (content.match(/\/\/.*$|#.*$|--.*$/gm) || []).length
      const multiLine = (content.match(/\/\*[\s\S]*?\*\/|'''[\s\S]*?'''|"""[\s\S]*?"""/gm) || []).join('').split('\n').length
      totalComments += (singleLine + multiLine)
      
      if (content.match(/^ {2,4}\w/m)) spaceIndent++
      if (content.match(/^\t\w/m)) tabIndent++
    })

    results.codeQuality.avgComplexity = codeFiles.length > 0 ? Math.round(totalComplexity / codeFiles.length) : 0
    results.codeQuality.complexityLabel = this.getComplexityLabel(results.codeQuality.avgComplexity)
    results.codeQuality.commentRatio = totalLines > 0 ? Math.round((totalComments / totalLines) * 100) : 0
    results.codeQuality.duplicateCode = this.calculateDuplicates(fileContents, totalLines)
    
    const totalIndentFiles = spaceIndent + tabIndent
    results.codeQuality.styleConsistency = totalIndentFiles > 0 ? Math.round((Math.max(spaceIndent, tabIndent) / totalIndentFiles) * 100) : 100
  },

  calculateDuplicates(fileContents, totalLines) {
    let dupLines = 0, seen = new Map()
    fileContents.forEach(({ content }) => {
      const lines = content.split('\n').map(l => l.trim()).filter(l => l.length > 40)
      for (let i = 0; i < lines.length - 5; i++) {
        const block = lines.slice(i, i + 5).join('\n')
        if (seen.has(block)) { dupLines += 5; break }
        seen.set(block, true)
      }
    })
    return totalLines > 0 ? Math.min(Math.round((dupLines / totalLines) * 100), 100) : 0
  },

  analyzeStructure(results, folderPath, files, fileContents) {
    const filteredFiles = files.filter(f => !f.path.includes('node_modules') && !f.path.includes('dist') && !f.path.includes('.git'))
    
    results.structure.directoryDepth = Math.max(0, ...filteredFiles.map(f => {
      const relative = path.relative(folderPath, f.path)
      return relative.split(/[\\/]/).length
    }))

    const dirs = new Set(filteredFiles.map(f => path.dirname(path.relative(folderPath, f.path)).split(/[\\/]/)[0]))
    const standardDirs = ['src', 'lib', 'test', 'tests', 'docs', 'assets', 'public', 'app', 'pkg', 'cmd', 'internal']
    const foundStandard = standardDirs.filter(d => dirs.has(d)).length
    results.structure.orgClarity = Math.min(100, Math.round((foundStandard / 3) * 100))

    let totalImports = 0
    let exports = new Set(), imports = new Set()
    
    fileContents.forEach(({ content }) => {
      if (!content) return
      totalImports += (content.match(/import|require|using|include|use/g) || []).length
      
      // Export/Import heuristics
      const expMatches = content.match(/export (const|function|class|let|var|type|interface|pub) (\w+)/g)
      if (expMatches) expMatches.forEach(m => exports.add(m.split(' ').pop()))
      
      const impMatches = content.match(/import {? ([\w, ]+) }? from/g)
      if (impMatches) impMatches.forEach(m => {
        const p = m.match(/{? ([\w, ]+) }?/)
        if (p) p[1].split(',').map(s => s.trim()).forEach(s => imports.add(s))
      })
    })

    results.structure.couplingScore = fileContents.length > 0 ? Math.round(totalImports / fileContents.length) : 0
    let dead = 0
    exports.forEach(exp => { if (!imports.has(exp)) dead++ })
    results.structure.deadCode = exports.size > 0 ? Math.round((dead / exports.size) * 100) : 0
  },

  analyzeSecurityPitfalls(results, fileContents) {
    // Only scan actual source code files for secrets, exclude large data/markup files
    const sourceCodeFiles = fileContents.filter(f => 
      f.path.match(/\.(js|jsx|ts|tsx|py|go|rs|php|rb|sh|bash)$/i)
    )

    // Look for assignment patterns: key = "...", "token": "...", etc.
    const secretRegex = /(?:key|token|secret|password|auth|api|id|credential|sid|private)\s*[:=]\s*["']([A-Za-z0-9/+=_-]{16,})["']/gi
    const specificServiceRegex = /(?:AIza[0-9A-Za-z-_]{35})|(?:sk_[a-zA-Z0-9]{24})|(?:ghp_[a-zA-Z0-9]{36})/g
    const dangerousRegex = /eval\(|innerHTML|document\.write|DangerouslySetInnerHTML|System\.cmd|exec\(|os\.system/g
    
    let secretsFound = 0, dangerFns = 0
    
    sourceCodeFiles.forEach(({ path: filePath, content }) => {
      if (!content) return
      
      const assignments = [...content.matchAll(secretRegex)]
      const specifics = content.match(specificServiceRegex) || []
      
      const totalSecrets = assignments.length + specifics.length
      if (totalSecrets > 0) {
        secretsFound += totalSecrets
        results.security.issues.push({ type: 'Secret', file: path.basename(filePath) })
      }
      
      const dangers = content.match(dangerousRegex) || []
      if (dangers.length > 0) {
        dangerFns += dangers.length
        results.security.issues.push({ type: 'Risk', file: path.basename(filePath) })
      }
    })
    
    results.security.secrets = secretsFound
    results.security.dangerousFns = dangerFns
    results.security.secureScore = Math.max(0, 100 - (secretsFound * 20) - (dangerFns * 5))
  },

  async analyzeDependencies(results, folderPath, fileContents) {
    try {
      const pkgPath = path.join(folderPath, 'package.json')
      const pkg = JSON.parse(await fs.readFile(pkgPath, 'utf-8'))
      const deps = { ...pkg.dependencies, ...pkg.devDependencies }
      results.dependencies.total = Object.keys(deps).length
      
      const outdated = await execPromise('npm outdated --json', { cwd: folderPath }).catch(e => e)
      if (outdated.stdout) {
        results.dependencies.outdated = Object.keys(JSON.parse(outdated.stdout)).length
        results.dependencies.freshness = Math.max(0, 100 - (results.dependencies.outdated * 5))
      }

      const audit = await execPromise('npm audit --json', { cwd: folderPath }).catch(e => e)
      if (audit.stdout) {
        results.dependencies.vulnerable = JSON.parse(audit.stdout).metadata?.vulnerabilities?.total || 0
        results.dependencies.safety = Math.max(0, 100 - (results.dependencies.vulnerable * 10))
      }
    } catch (e) {}
  },

  async analyzeEvolution(results, folderPath) {
    try {
      await fs.access(path.join(folderPath, '.git'))
      const { stdout: last } = await execPromise('git log -1 --format=%cr', { cwd: folderPath })
      results.evolution.recency = last.trim()
      const { stdout: count } = await execPromise('git rev-list --count --since="30 days ago" HEAD', { cwd: folderPath })
      results.evolution.frequency = parseInt(count.trim())
      const { stdout: churn } = await execPromise('git log --format=format: --name-only | sort | uniq -c | sort -rg | head -1', { cwd: folderPath })
      const maxChurn = churn.trim().split(/\s+/)[0] || 0
      results.evolution.stability = Math.max(0, 100 - (parseInt(maxChurn) * 2))
      results.evolution.maintainability = Math.max(0, Math.round(171 - (5.2 * Math.log(Math.max(1, results.basicStats.totalLoC))) - (0.23 * results.codeQuality.avgComplexity)))
    } catch (e) { results.evolution.maintainability = 75 }
  },

  async analyzeCompleteness(results, folderPath) {
    const items = await fs.readdir(folderPath)
    
    // 1. README Quality
    const readmeFile = items.find(i => i.toLowerCase().includes('readme'))
    if (readmeFile) {
      const content = await fs.readFile(path.join(folderPath, readmeFile), 'utf-8')
      if (content.length < 200) {
        results.completeness.readme = { status: false, message: 'README is too short or lacks detail' }
      } else if ((content.match(/^#+ /gm) || []).length < 2) {
        results.completeness.readme = { status: false, message: 'README lacks proper structure (headers)' }
      } else {
        results.completeness.readme = { status: true, message: null }
      }
      
      // 2. Instructions Quality (Usage/Installation)
      const hasInstall = content.toLowerCase().includes('install') || content.toLowerCase().includes('npm')
      const hasUsage = content.toLowerCase().includes('usage') || content.toLowerCase().includes('getting started')
      const hasCodeBlocks = content.includes('```')
      
      if (!hasInstall && !hasUsage) {
        results.completeness.instructions = { status: false, message: 'Missing installation or usage guide' }
      } else if (!hasCodeBlocks) {
        results.completeness.instructions = { status: false, message: 'Instructions lack code examples' }
      } else {
        results.completeness.instructions = { status: true, message: null }
      }
    } else {
      results.completeness.readme = { status: false, message: null }
      results.completeness.instructions = { status: false, message: null }
    }

    // 3. License Quality
    const licenseFile = items.find(i => i.toLowerCase().includes('license') || i.toLowerCase().includes('copying'))
    let pkgLicense = null
    try {
      const pkg = JSON.parse(await fs.readFile(path.join(folderPath, 'package.json'), 'utf-8'))
      pkgLicense = pkg.license
    } catch (e) {}

    if (licenseFile) {
      const content = await fs.readFile(path.join(folderPath, licenseFile), 'utf-8')
      const commonLicenses = ['MIT', 'Apache', 'GPL', 'BSD', 'ISC', 'Copyright']
      const isGenuine = commonLicenses.some(l => content.toLowerCase().includes(l.toLowerCase())) && content.length > 20
      if (!isGenuine) {
        results.completeness.license = { status: false, message: 'License file appears empty or non-standard' }
      } else {
        results.completeness.license = { status: true, message: null }
      }
    } else if (pkgLicense && pkgLicense !== 'ISC') {
      results.completeness.license = { status: true, message: null }
    } else {
      results.completeness.license = { status: false, message: null }
    }

    // 4. Config Quality
    const configFiles = items.filter(i => i.includes('.env') || i.includes('config') || i.includes('.yml') || i.includes('.json'))
    if (configFiles.length > 0) {
      results.completeness.config = { status: true, message: null }
    } else {
      results.completeness.config = { status: false, message: null }
    }

    // Score calculation
    let score = 0
    if (results.completeness.readme.status) score += 40
    if (results.completeness.instructions.status) score += 30
    if (results.completeness.config.status) score += 20
    if (results.completeness.license.status) score += 10
    results.completeness.score = score
  },

  analyzeRobustness(results, fileContents) {
    let trys = 0, valids = 0, logs = 0
    fileContents.forEach(({ content }) => {
      trys += (content.match(/try\s*{|catch\s*\(|rescue|recover/g) || []).length
      valids += (content.match(/if\s*\(!|validate|check|assert|panic/g) || []).length
      logs += (content.match(/console\.|logger|fmt\.Print|print\(|log\./g) || []).length
    })
    const loc = results.basicStats.totalLoC
    results.robustness.errorHandling = loc > 0 ? Math.min(100, Math.round((trys / (loc / 100)) * 100)) : 0
    results.robustness.inputValidation = loc > 0 ? Math.min(100, Math.round((valids / (loc / 100)) * 100)) : 0
    results.robustness.logging = loc > 0 ? Math.min(100, Math.round((logs / (loc / 100)) * 100)) : 0
  },

  analyzeScalability(results, files, fileContents) {
    const loc = results.basicStats.totalLoC
    results.scalability.modularity = loc > 0 ? Math.min(100, Math.round((files.length / (loc / 50)) * 100)) : 0
    const ui = files.filter(f => f.path.match(/components|views|ui|templates/i)).length
    const logic = files.filter(f => f.path.match(/lib|services|core|utils|models/i)).length
    results.scalability.separationOfConcerns = (ui > 0 && logic > 0) ? 100 : 60
    let ext = 0
    fileContents.forEach(({ content }) => { ext += (content.match(/plugin|hook|provider|extend|middleware|interface/gi) || []).length })
    results.scalability.extensibility = loc > 0 ? Math.min(100, Math.round((ext / (loc / 200)) * 100)) : 0
  },

  analyzeUsability(results, folderPath, files) {
    results.usability.setupEase = results.completeness.instructions ? 100 : 50
    results.usability.folderClarity = results.structure.orgClarity
  },

  async analyzeGit(results, folderPath) {
    try {
      await fs.access(path.join(folderPath, '.git'))
      results.git.isRepo = true
      const { stdout: st } = await execPromise('git status --porcelain', { cwd: folderPath })
      results.git.uncommittedChanges = st.trim().split('\n').filter(l => l).length
      const { stdout: log } = await execPromise('git log -n 10 --format=%s', { cwd: folderPath })
      results.git.recentCommits = log.trim().split('\n')
      const goodMsgs = results.git.recentCommits.filter(m => m.length > 8).length
      results.git.messageQuality = results.git.recentCommits.length > 0 ? Math.round((goodMsgs / results.git.recentCommits.length) * 100) : 0
    } catch (e) { results.git.isRepo = false }
  },

  calculateUniversalHealthScore(r) {
    const s = {
        quality: Math.max(0, 100 - r.codeQuality.duplicateCode - (r.codeQuality.avgComplexity > 15 ? 15 : 0)) * 0.8 + r.codeQuality.styleConsistency * 0.2,
        struct: r.structure.orgClarity * 0.5 + (100 - r.structure.deadCode) * 0.5,
        sec: r.security.secureScore * 0.7 + r.dependencies.safety * 0.3,
        comp: r.completeness.score,
        robust: (r.robustness.errorHandling + r.robustness.inputValidation + r.robustness.logging) / 3,
        scale: (r.scalability.modularity + r.scalability.separationOfConcerns + r.scalability.extensibility) / 3,
        use: (r.usability.setupEase + r.usability.folderClarity) / 2
    }
    const total = (s.quality * 0.2) + (s.struct * 0.15) + (s.sec * 0.2) + (s.comp * 0.15) + (s.robust * 0.1) + (s.scale * 0.1) + (s.use * 0.1)
    return Math.max(5, Math.min(100, Math.round(total)))
  },

  getHealthLabel(s) { return s > 85 ? 'Excellent' : (s > 70 ? 'Healthy' : (s > 50 ? 'Fair' : 'Poor')) },

  getComplexityLabel(avg) {
    if (avg <= 5) return 'Simple'
    if (avg <= 10) return 'Balanced'
    if (avg <= 20) return 'Moderate'
    if (avg <= 40) return 'Complex'
    return 'High Risk'
  }
}
