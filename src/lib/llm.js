import { GoogleGenerativeAI } from '@google/generative-ai'
import { OpenAI } from 'openai'

export const llm = {
  async query(prompt, model, config) {
    if (!config) {
      return 'Error: Configuration missing'
    }

    const { provider, apiKey, baseUrl } = config
    
    if (!apiKey && provider !== 'ollama') {
      return `Error: API Key is required for ${provider}`
    }

    try {
      if (provider === 'gemini') {
        const genAI = new GoogleGenerativeAI(apiKey)
        const modelName = model || 'gemini-flash-latest'
        const modelInstance = genAI.getGenerativeModel({ model: modelName })
        
        const result = await modelInstance.generateContent({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: {
            maxOutputTokens: 2048,
          },
        })
        
        const response = await result.response
        const text = response.text()
        return text || 'Error: Empty response from Gemini'
      } else if (provider === 'groq') {
        const openai = new OpenAI({ apiKey, baseURL: 'https://api.groq.com/openai/v1' })
        const completion = await openai.chat.completions.create({
          messages: [{ role: 'user', content: prompt }],
          model: model || 'llama-3.1-8b-instant',
        })
        return completion.choices[0].message.content
      } else if (provider === 'ollama') {
        const response = await fetch(`${baseUrl || 'http://localhost:11434'}/api/generate`, {
          method: 'POST',
          body: JSON.stringify({ model: model || 'llama3', prompt, stream: false }),
        })
        const data = await response.json()
        return data.response
      }
      throw new Error(`Unsupported provider: ${provider}`)
    } catch (error) {
      console.error('LLM Query Error:', error)
      return `Error: ${error.message}`
    }
  }
}
