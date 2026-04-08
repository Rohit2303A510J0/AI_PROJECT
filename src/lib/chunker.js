import fs from 'node:fs/promises'

export const chunker = {
  async processFiles(files, chunkSize = 1000) {
    const allChunks = []
    for (const file of files) {
      try {
        const content = await fs.readFile(file.path, 'utf-8')
        const lines = content.split('\n')
        for (let i = 0; i < lines.length; i += Math.ceil(chunkSize / 40)) { // rough estimate of 40 chars per line
          const chunkLines = lines.slice(i, i + Math.ceil(chunkSize / 40))
          allChunks.push({
            path: file.path,
            text: chunkLines.join('\n'),
            startIndex: i
          })
        }
      } catch (e) {
        console.error(`Skipping ${file.path}: ${e.message}`)
      }
    }
    return allChunks
  }
}
