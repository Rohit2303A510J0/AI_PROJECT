import React, { useState, useRef, useEffect } from 'react'
import { Send, Bot, User, Code, FileText, CheckCircle2, AlertCircle, Save, RotateCcw } from 'lucide-react'
import { marked } from 'marked'

function Chat({ messages, setMessages, selectedFile, flatList, config, onRefreshTree, onToggleModel }) {
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [mode, setMode] = useState('general') // 'general' or 'file'
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(scrollToBottom, [messages])

  const handleReset = () => {
    if (confirm('Clear chat history?')) {
      setMessages([])
    }
  }

  const handleSend = async () => {
    if (!input.trim() || isLoading) return

    const userMessage = { role: 'user', content: input }
    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    try {
      let response
      if (mode === 'file' && selectedFile) {
        response = await window.electron.getFileAnalysis({
          query: input,
          filePath: selectedFile.path,
          content: selectedFile.content,
          model: config.model,
          config
        })
      } else {
        response = await window.electron.semanticSearch({
          query: input,
          files: flatList,
          model: config.model,
          config
        })
      }
      setMessages(prev => [...prev, { role: 'bot', content: response }])
    } catch (error) {
      setMessages(prev => [...prev, { role: 'bot', content: `Error: ${error.message}` }])
    } finally {
      setIsLoading(false)
    }
  }

  const applyFileChange = async (filePath, content, messageIndex) => {
    try {
      const result = await window.electron.writeFile({ filePath, content })
      if (result.success) {
        const newMessages = [...messages]
        newMessages[messageIndex].applied = true
        setMessages(newMessages)
        if (onRefreshTree) onRefreshTree()
      } else {
        alert('Failed to apply change: ' + result.error)
      }
    } catch (error) {
      alert('Error applying change: ' + error.message)
    }
  }

  const MessageContent = ({ content, messageIndex, applied }) => {
    // Regex to find ```file:path\ncontent``` blocks
    const fileBlockRegex = /```file:(.*?)\n([\s\S]*?)```/g
    const parts = []
    let lastIndex = 0
    let match

    while ((match = fileBlockRegex.exec(content)) !== null) {
      // Add text before the match
      if (match.index > lastIndex) {
        parts.push({ type: 'text', content: content.slice(lastIndex, match.index) })
      }

      const filePath = match[1].trim()
      const fileContent = match[2]
      
      parts.push({ 
        type: 'fileChange', 
        filePath, 
        fileContent,
        applied
      })
      
      lastIndex = fileBlockRegex.lastIndex
    }

    if (lastIndex < content.length) {
      parts.push({ type: 'text', content: content.slice(lastIndex) })
    }

    if (parts.length === 0) {
      return <div className="prose prose-invert prose-emerald max-w-none text-zinc-300 text-sm leading-relaxed" 
                  dangerouslySetInnerHTML={{ __html: marked.parse(content) }} />
    }

    return (
      <div className="space-y-4">
        {parts.map((part, i) => {
          if (part.type === 'text') {
            return <div key={i} className="prose prose-invert prose-emerald max-w-none text-zinc-300 text-sm leading-relaxed" 
                        dangerouslySetInnerHTML={{ __html: marked.parse(part.content) }} />
          } else {
            return (
              <div key={i} className="my-4 border border-emerald-500/30 rounded-xl overflow-hidden bg-zinc-950/50 shadow-lg">
                <div className="bg-emerald-500/10 px-4 py-2 border-b border-emerald-500/20 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Save size={14} className="text-emerald-500" />
                    <span className="text-xs font-mono text-emerald-400 truncate max-w-xs">{part.filePath}</span>
                  </div>
                  <button 
                    onClick={() => applyFileChange(part.filePath, part.fileContent, messageIndex)}
                    disabled={part.applied}
                    className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all
                      ${part.applied 
                        ? 'bg-zinc-800 text-zinc-500 cursor-default' 
                        : 'bg-emerald-600 hover:bg-emerald-500 text-white active:scale-95 shadow-lg shadow-emerald-900/20'}`}
                  >
                    {part.applied ? <CheckCircle2 size={12} /> : <Save size={12} />}
                    {part.applied ? 'Applied' : 'Apply Change'}
                  </button>
                </div>
                <div className="p-4 overflow-x-auto">
                  <pre className="text-xs font-mono text-zinc-400 line-clamp-10">
                    {part.fileContent}
                  </pre>
                </div>
              </div>
            )
          }
        })}
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full bg-zinc-950">
      {/* Chat Header / Mode Bar */}
      <div className="bg-zinc-900/80 backdrop-blur-md px-6 py-3 flex items-center justify-between border-b border-zinc-800/50 z-10">
        <div className="flex items-center gap-4">
          {selectedFile && (
            <div className="flex items-center gap-3 pr-4 border-r border-zinc-800">
              <div className="p-1.5 bg-emerald-500/10 rounded-lg">
                <Code size={16} className="text-emerald-500" />
              </div>
              <div>
                <div className="text-xs text-zinc-500 font-medium truncate max-w-[150px]">{selectedFile.name}</div>
              </div>
              <button 
                onClick={() => setMode(mode === 'file' ? 'general' : 'file')}
                className={`flex items-center gap-2 text-[10px] px-3 py-1 rounded-full font-bold uppercase tracking-wider transition-all
                  ${mode === 'file' 
                    ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/40' 
                    : 'bg-zinc-800 text-zinc-500 hover:text-zinc-300'}`}
              >
                {mode === 'file' ? 'File Mode' : 'General'}
              </button>
            </div>
          )}
          
          <div className="flex items-center gap-2 bg-zinc-900 rounded-lg p-1 border border-zinc-800">
            <button 
              onClick={() => onToggleModel('gemini')}
              className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all ${config.provider === 'gemini' ? 'bg-emerald-600 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
            >
              GEMINI
            </button>
            <button 
              onClick={() => onToggleModel('groq')}
              className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all ${config.provider === 'groq' ? 'bg-emerald-600 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
            >
              GROQ
            </button>
          </div>
        </div>

        <button 
          onClick={handleReset}
          className="p-2 text-zinc-500 hover:text-red-400 hover:bg-red-400/10 rounded-xl transition-all group"
          title="Reset Chat"
        >
          <RotateCcw size={18} className="group-active:rotate-[-180deg] transition-transform duration-500" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-zinc-500 space-y-6 max-w-md mx-auto">
            <div className="w-20 h-20 rounded-3xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 shadow-inner">
              <Bot size={40} className="text-emerald-500" />
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-xl font-bold text-zinc-200">System Initialized</h3>
              <p className="text-sm text-zinc-500 leading-relaxed">
                Hello, I am CodeSage. I can help you understand your architecture, find bugs, or implement new features.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 w-full">
              {['Explain this code', 'Find performance bottlenecks', 'Implement unit tests', 'Refactor for readability'].map(hint => (
                <button 
                  key={hint}
                  onClick={() => setInput(hint)}
                  className="px-3 py-2 text-left text-[11px] text-zinc-500 border border-zinc-800 rounded-xl hover:bg-zinc-900 hover:text-zinc-300 transition-colors"
                >
                  {hint}
                </button>
              ))}
            </div>
          </div>
        )}
        
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-5 group animate-in slide-in-from-bottom-2 duration-300 ${msg.role === 'bot' ? 'bg-zinc-900/30 p-6 rounded-2xl border border-zinc-800/50' : 'px-2'}`}>
            <div className="shrink-0">
              {msg.role === 'bot' ? (
                <div className="w-10 h-10 rounded-xl bg-emerald-600/10 border border-emerald-500/20 flex items-center justify-center shadow-lg">
                  <Bot size={22} className="text-emerald-500" />
                </div>
              ) : (
                <div className="w-10 h-10 rounded-xl bg-zinc-800 border border-zinc-700 flex items-center justify-center">
                  <User size={22} className="text-zinc-400" />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2">
                <span className={`text-xs font-bold uppercase tracking-wider ${msg.role === 'bot' ? 'text-emerald-500' : 'text-zinc-400'}`}>
                  {msg.role === 'bot' ? 'CodeSage' : 'User'}
                </span>
                <span className="text-[10px] text-zinc-600 font-medium">{new Date().toLocaleTimeString()}</span>
              </div>
              <MessageContent content={msg.content} messageIndex={i} applied={msg.applied} />
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="flex gap-5 bg-zinc-900/30 p-6 rounded-2xl border border-zinc-800/50">
            <div className="shrink-0">
              <div className="w-10 h-10 rounded-xl bg-emerald-600/10 border border-emerald-500/20 flex items-center justify-center animate-pulse">
                <Bot size={22} className="text-emerald-500" />
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 bg-emerald-500/50 rounded-full animate-bounce" />
              <div className="w-1.5 h-1.5 bg-emerald-500/50 rounded-full animate-bounce [animation-delay:0.2s]" />
              <div className="w-1.5 h-1.5 bg-emerald-500/50 rounded-full animate-bounce [animation-delay:0.4s]" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-6 border-t border-zinc-800/50 bg-zinc-950">
        <div className="max-w-4xl mx-auto relative group">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-emerald-500/20 to-blue-500/20 rounded-2xl blur opacity-0 group-focus-within:opacity-100 transition duration-500" />
          <div className="relative">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  handleSend()
                }
              }}
              placeholder={mode === 'file' ? `Ask about ${selectedFile.name}...` : "Ask CodeSage about the codebase..."}
              className="w-full bg-zinc-900 text-zinc-200 border border-zinc-800 rounded-2xl px-5 py-4 pr-14 focus:outline-none focus:border-emerald-500/50 transition-all resize-none max-h-40 min-h-[60px] custom-scrollbar text-sm shadow-2xl"
              rows={1}
            />
            <button 
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className="absolute right-3 bottom-3 p-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white disabled:opacity-50 disabled:hover:bg-emerald-600 transition-all active:scale-90 shadow-lg shadow-emerald-900/40"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Chat
