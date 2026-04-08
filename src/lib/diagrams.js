import fs from 'node:fs/promises'
import path from 'node:path'

export const diagrams = {
  async generate(folderPath, files) {
    const depGraph = await this.generateDependencyGraph(folderPath, files)
    const archGraph = await this.generateArchitectureGraph(folderPath, files)
    
    return {
      dependency: depGraph,
      architecture: archGraph
    }
  },

  async generateDependencyGraph(folderPath, files) {
    let diagram = 'graph LR\n'
    diagram += '  %% Dependency Graph\n'
    diagram += '  classDef default fill:#18181b,stroke:#3f3f46,color:#a1a1aa,stroke-width:1px;\n'
    diagram += '  classDef highlight fill:#064e3b,stroke:#10b981,color:#ecfdf5,stroke-width:2px;\n'
    
    const relationships = []
    const nodes = new Set()

    for (const file of files) {
      if (!file.path.endsWith('.js') && !file.path.endsWith('.jsx') && !file.path.endsWith('.ts') && !file.path.endsWith('.tsx')) continue
      
      try {
        const content = await fs.readFile(file.path, 'utf-8')
        const relPath = path.relative(folderPath, file.path)
        const nodeName = relPath.replace(/\\/g, '/').replace(/[^a-zA-Z0-9]/g, '_')
        const label = path.basename(file.path)
        
        nodes.add(`${nodeName}["${label}"]`)

        const importRegex = /import.*from\s+['"](.+)['"]/g
        let match
        while ((match = importRegex.exec(content)) !== null) {
          const target = match[1]
          if (target.startsWith('.')) {
            try {
                let targetPath = path.resolve(path.dirname(file.path), target)
                // Add extensions if missing
                if (!targetPath.match(/\.(js|jsx|ts|tsx)$/)) {
                    const possibleExts = ['.js', '.jsx', '.ts', '.tsx', '/index.js', '/index.jsx']
                    for (const ext of possibleExts) {
                        try {
                            const p = targetPath + ext
                            await fs.access(p)
                            targetPath = p
                            break
                        } catch {}
                    }
                }
                
                const relTarget = path.relative(folderPath, targetPath).replace(/\\/g, '/').replace(/[^a-zA-Z0-9]/g, '_')
                const targetLabel = path.basename(targetPath)
                
                nodes.add(`${relTarget}["${targetLabel}"]`)
                relationships.push(`${nodeName} --> ${relTarget}`)
            } catch (err) {
                // ignore resolution errors
            }
          }
        }
      } catch (e) {
        console.error(e)
      }
    }

    if (relationships.length === 0) {
      return 'graph TD\n  No_Dependencies["No clear dependencies found"]'
    }

    return diagram + Array.from(nodes).join('\n  ') + '\n  ' + [...new Set(relationships)].join('\n  ')
  },

  async generateArchitectureGraph(folderPath, files) {
    let diagram = 'graph TB\n'
    diagram += '  direction TB\n'
    diagram += '  classDef default fill:#09090b,stroke:#27272a,color:#a1a1aa,stroke-width:2px,font-size:14px,font-family:Inter;\n'
    diagram += '  classDef folder fill:#064e3b,stroke:#10b981,color:#ecfdf5,stroke-width:3px,font-size:16px,font-weight:bold,font-family:Inter;\n'
    diagram += '  classDef file fill:#18181b,stroke:#3f3f46,color:#e4e4e7,stroke-width:2px,font-size:14px,font-family:Inter;\n'

    const structure = {}

    for (const file of files) {
      if (file.path.includes('node_modules') || file.path.includes('dist-electron') || file.path.includes('.git')) continue
      const relPath = path.relative(folderPath, file.path)
      const parts = relPath.split(/[\\/]/)
      
      let current = structure
      for (let i = 0; i < parts.length - 1; i++) {
        if (!current[parts[i]]) current[parts[i]] = {}
        current = current[parts[i]]
      }
      current[parts[parts.length - 1]] = true
    }

    const processStructure = (obj, parentName = 'root') => {
      let result = ''
      for (const key in obj) {
        const nodeName = (parentName + '_' + key).replace(/[^a-zA-Z0-9]/g, '_')
        if (obj[key] === true) {
          result += `  ${parentName} --- ${nodeName}["${key}"]\n`
          result += `  class ${nodeName} file\n`
        } else {
          result += `  ${parentName} --> ${nodeName}(["${key}"])\n`
          result += `  class ${nodeName} folder\n`
          result += processStructure(obj[key], nodeName)
        }
      }
      return result
    }

    return diagram + '  root(["' + path.basename(folderPath) + '"])\n  class root folder\n' + processStructure(structure)
  }
}
