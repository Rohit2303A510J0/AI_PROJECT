export const rag = {
  async retrieve(query, chunks, topK = 5) {
    // Simple keyword-based scoring for now (could be improved with embeddings)
    const keywords = query.toLowerCase().split(/\s+/)
    const scoredChunks = chunks.map(chunk => {
      let score = 0
      const textLower = chunk.text.toLowerCase()
      for (const keyword of keywords) {
        if (textLower.includes(keyword)) score++
      }
      return { ...chunk, score }
    })
    return scoredChunks
      .sort((a, b) => b.score - a.score)
      .slice(0, topK)
      .filter(c => c.score > 0)
  }
}
