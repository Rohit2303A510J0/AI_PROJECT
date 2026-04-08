import React from 'react'
import { FolderOpen, Settings as SettingsIcon, MessageSquare, FileText } from 'lucide-react'

function Header({ folderPath, onSelectFolder, onToggleSettings, onToggleView, currentView }) {
  return (
    <header className="h-14 border-b border-zinc-800 bg-zinc-950 flex items-center px-4 justify-between drag">
      <div className="flex items-center gap-4 no-drag">
        <h1 className="font-bold text-lg text-emerald-500 mr-4">CodeSage Navigator</h1>
        <button 
          onClick={onSelectFolder}
          className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-zinc-800 hover:bg-zinc-700 transition-colors text-sm"
        >
          <FolderOpen size={16} />
          <span>{folderPath ? folderPath.split(/[\\/]/).pop() : 'Select Folder'}</span>
        </button>
      </div>

      <div className="flex items-center gap-2 no-drag">
        <nav className="flex items-center gap-1 bg-zinc-800 p-1 rounded-lg mr-4">
          <button 
            onClick={() => onToggleView('chat')}
            className={`flex items-center gap-2 px-3 py-1 rounded-md text-sm transition-all ${currentView === 'chat' ? 'bg-emerald-600 text-white shadow-sm' : 'hover:bg-zinc-700'}`}
          >
            <MessageSquare size={16} />
            <span>Chat</span>
          </button>
          <button 
            onClick={() => onToggleView('docs')}
            className={`flex items-center gap-2 px-3 py-1 rounded-md text-sm transition-all ${currentView === 'docs' ? 'bg-emerald-600 text-white shadow-sm' : 'hover:bg-zinc-700'}`}
          >
            <FileText size={16} />
            <span>Docs</span>
          </button>
        </nav>
        <button 
          onClick={onToggleSettings}
          className="p-2 rounded-md hover:bg-zinc-800 transition-colors"
          title="Settings"
        >
          <SettingsIcon size={20} />
        </button>
      </div>
    </header>
  )
}

export default Header
