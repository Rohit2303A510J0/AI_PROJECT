import React, { useState, useEffect } from 'react'
import { Save, X, Terminal as TerminalIcon } from 'lucide-react'

function Editor({ selectedFile, onSave, onClose }) {
  const [content, setContent] = useState('')

  useEffect(() => {
    if (selectedFile) {
      setContent(selectedFile.content || '')
    }
  }, [selectedFile])

  const handleSave = () => {
    onSave(selectedFile.path, content)
  }

  if (!selectedFile) return null

  return (
    <div className="flex flex-col h-full bg-zinc-950 border-l border-zinc-800">
      <div className="flex items-center justify-between px-4 py-2 bg-zinc-900 border-b border-zinc-800">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-zinc-400">{selectedFile.name}</span>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={handleSave}
            className="p-1.5 rounded hover:bg-zinc-800 text-zinc-400 hover:text-emerald-500 transition-colors"
            title="Save (Ctrl+S)"
          >
            <Save size={16} />
          </button>
          <button 
            onClick={onClose}
            className="p-1.5 rounded hover:bg-zinc-800 text-zinc-400 hover:text-red-500 transition-colors"
          >
            <X size={16} />
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-hidden relative">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 's' && (e.ctrlKey || e.metaKey)) {
              e.preventDefault()
              handleSave()
            }
          }}
          className="w-full h-full bg-zinc-950 text-zinc-300 p-4 font-mono text-sm outline-none resize-none selection:bg-emerald-500/30"
          spellCheck={false}
        />
      </div>
    </div>
  )
}

export default Editor
