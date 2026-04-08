import React, { useState } from 'react'
import { Folder, File, ChevronRight, ChevronDown, Search, FolderTree } from 'lucide-react'

const TreeItem = ({ item, onFileSelect, selectedFilePath, level = 0, defaultOpen = false }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen)
  const isSelected = selectedFilePath === item.path

  const toggleOpen = (e) => {
    e.stopPropagation()
    setIsOpen(!isOpen)
  }

  if (item.type === 'directory') {
    return (
      <div className="select-none overflow-hidden">
        <div 
          onClick={toggleOpen}
          className={`flex items-center gap-2 py-1.5 px-3 mx-2 my-0.5 rounded-lg cursor-pointer transition-all duration-200 ease-out group
            ${isOpen ? 'text-zinc-200' : 'text-zinc-400'} 
            hover:bg-zinc-800/50 hover:text-zinc-100`}
          style={{ paddingLeft: `${level * 12 + 8}px` }}
        >
          <span className={`transition-transform duration-200 ${isOpen ? 'rotate-90' : ''}`}>
            <ChevronRight size={14} className="text-zinc-500 group-hover:text-zinc-300" />
          </span>
          <Folder size={16} className={`${isOpen ? 'text-emerald-500' : 'text-emerald-600/70'} transition-colors`} />
          <span className="truncate text-sm font-medium">{item.name}</span>
        </div>
        <div 
          className={`overflow-hidden transition-all duration-300 ease-in-out ${isOpen ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'}`}
        >
          {item.children?.map(child => (
            <TreeItem 
              key={child.path} 
              item={child} 
              onFileSelect={onFileSelect} 
              selectedFilePath={selectedFilePath}
              level={level + 1} 
            />
          ))}
        </div>
      </div>
    )
  }

  const getFileIconColor = (name) => {
    if (name.endsWith('.js') || name.endsWith('.jsx')) return 'text-yellow-500/80'
    if (name.endsWith('.ts') || name.endsWith('.tsx')) return 'text-blue-500/80'
    if (name.endsWith('.css')) return 'text-sky-400/80'
    if (name.endsWith('.html')) return 'text-orange-500/80'
    if (name.endsWith('.json')) return 'text-emerald-400/80'
    return 'text-zinc-500'
  }

  return (
    <div 
      onClick={() => onFileSelect(item)}
      className={`flex items-center gap-2 py-1.5 px-3 mx-2 my-0.5 rounded-lg cursor-pointer transition-all duration-200 group
        ${isSelected 
          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
          : 'text-zinc-500 hover:bg-zinc-800/40 hover:text-zinc-300 border border-transparent'}`}
      style={{ paddingLeft: `${level * 12 + 28}px` }}
    >
      <File size={14} className={`${isSelected ? 'text-emerald-400' : getFileIconColor(item.name)} group-hover:scale-110 transition-transform`} />
      <span className="truncate text-sm">{item.name}</span>
      {isSelected && (
        <div className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]" />
      )}
    </div>
  )
}

function Sidebar({ tree, onFileSelect, selectedFilePath }) {
  const [search, setSearch] = useState('')

  return (
    <aside className="w-72 border-r border-zinc-800/50 bg-zinc-950 flex flex-col overflow-hidden shadow-2xl">
      <div className="p-4 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-zinc-100 font-bold tracking-tight">
            <div className="p-1.5 bg-emerald-500 rounded-lg">
              <FolderTree size={16} className="text-zinc-950" />
            </div>
            <span className="text-sm">EXPLORER</span>
          </div>
        </div>
        
        <div className="relative group">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600 group-focus-within:text-emerald-500 transition-colors" />
          <input 
            type="text"
            placeholder="Search files..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-zinc-900/50 border border-zinc-800 rounded-xl py-2 pl-9 pr-3 text-xs text-zinc-300 placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 transition-all"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pb-4 custom-scrollbar">
        {tree ? (
          <TreeItem 
            item={tree} 
            onFileSelect={onFileSelect} 
            selectedFilePath={selectedFilePath} 
            defaultOpen={true}
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-40 px-6 text-center space-y-3">
            <div className="p-3 bg-zinc-900 rounded-full">
              <Folder size={24} className="text-zinc-700" />
            </div>
            <p className="text-xs text-zinc-600 italic">
              No project workspace selected. Open a folder to begin.
            </p>
          </div>
        )}
      </div>

      <div className="p-3 border-t border-zinc-800/50 bg-zinc-900/20">
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-500/5 border border-emerald-500/10">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[10px] font-semibold text-emerald-500/80 uppercase tracking-widest">Active System</span>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
