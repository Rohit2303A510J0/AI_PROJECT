import fg from 'fast-glob'
import path from 'node:path'
import fs from 'node:fs/promises'

export const scanner = {
  async scan(folderPath) {
    if (!folderPath) {
      console.error('No folder path provided to scanner')
      return { tree: null, flatList: [] }
    }
    const entries = await fg(['**/*'], {
      cwd: folderPath,
      dot: false,
      ignore: [
        '**/node_modules/**',
        '**/dist/**',
        '**/dist-electron/**',
        '**/build/**',
        '**/.git/**',
        '**/*.png',
        '**/*.jpg',
        '**/*.jpeg',
        '**/*.gif',
        '**/*.pdf',
        '**/*.exe',
        '**/*.dll',
      ],
      absolute: true,
      stats: true,
    })

    const buildTree = (entries) => {
      // Normalize folder path to forward slashes for consistent processing
      const normalizedFolderPath = folderPath.replace(/\\/g, '/')
      const tree = { name: path.basename(normalizedFolderPath), path: normalizedFolderPath, children: [], type: 'directory' }
      
      for (const entry of entries) {
        // fast-glob already returns forward slashes, but let's be explicit
        const entryPath = entry.path.replace(/\\/g, '/')
        
        // Calculate relative path using forward slashes
        const relativePath = path.relative(folderPath, entry.path).replace(/\\/g, '/')
        const parts = relativePath.split('/')
        
        let current = tree
        for (let i = 0; i < parts.length; i++) {
          const part = parts[i]
          if (!part) continue
          
          const fullPath = path.join(folderPath, ...parts.slice(0, i + 1)).replace(/\\/g, '/')
          let child = current.children.find(c => c.name === part)
          
          if (!child) {
            child = {
              name: part,
              path: fullPath,
              type: i === parts.length - 1 ? 'file' : 'directory',
              children: i === parts.length - 1 ? undefined : []
            }
            current.children.push(child)
          }
          current = child
        }
      }
      return tree
    }

    return {
      tree: buildTree(entries),
      flatList: entries.map(e => ({ path: e.path, size: e.stats.size }))
    }
  }
}
