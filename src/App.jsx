import React, { useState, useEffect } from 'react'
import Header from './components/Header'
import Sidebar from './components/Sidebar'
import Chat from './components/Chat'
import DocView from './components/DocView'
import Settings from './components/Settings'
import Editor from './components/Editor'
import Terminal from './components/Terminal'

function App() {
  const [folderPath, setFolderPath] = useState(null)
  const [tree, setTree] = useState(null)
  const [flatList, setFlatList] = useState([])
  const [selectedFile, setSelectedFile] = useState(null)
  const [view, setView] = useState('chat') // 'chat' or 'docs'
  const [config, setConfig] = useState({
    provider: 'gemini',
    apiKey: '',
    model: 'gemini-flash-latest',
  })
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [showEditor, setShowEditor] = useState(false)
  const [messages, setMessages] = useState([])
  const [chatWidth, setChatWidth] = useState(450)
  const [isResizing, setIsResizing] = useState(false)

  const startResizing = (e) => {
    setIsResizing(true)
    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', stopResizing)
  }

  const handleMouseMove = (e) => {
    if (e.clientX > 300 && e.clientX < window.innerWidth - 400) {
      setChatWidth(e.clientX - 260) // Subtract Sidebar width (approx 260px)
    }
  }

  const stopResizing = () => {
    setIsResizing(false)
    document.removeEventListener('mousemove', handleMouseMove)
    document.removeEventListener('mouseup', stopResizing)
  }

  useEffect(() => {
    const loadConfig = async () => {
      const savedConfig = await window.electron.getConfig()
      const provider = savedConfig.geminiApiKey ? 'gemini' : (savedConfig.groqApiKey ? 'groq' : 'gemini')
      setConfig(prev => ({
        ...prev,
        apiKey: provider === 'gemini' ? savedConfig.geminiApiKey : savedConfig.groqApiKey,
        provider,
        model: provider === 'gemini' ? 'gemini-flash-latest' : 'llama-3.1-8b-instant'
      }))
    }
    loadConfig()
  }, [])

  const handleToggleModel = async (provider) => {
    const savedConfig = await window.electron.getConfig()
    setConfig(prev => ({
      ...prev,
      provider,
      apiKey: provider === 'gemini' ? savedConfig.geminiApiKey : savedConfig.groqApiKey,
      model: provider === 'gemini' ? 'gemini-flash-latest' : 'llama-3.1-8b-instant'
    }))
  }

  const handleSelectFolder = async (pathOverride) => {
    const path = pathOverride || await window.electron.selectFolder()
    if (path) {
      // If it's a new folder (not just a refresh), reset UI
      if (path !== folderPath) {
        setSelectedFile(null)
        setShowEditor(false)
        setTree(null)
        setFlatList([])
        setMessages([])
      }

      setFolderPath(path)
      const scanResult = await window.electron.scanFolder(path)
      setTree(scanResult.tree)
      setFlatList(scanResult.flatList)
      
      if (selectedFile) {
        const updatedFile = scanResult.flatList.find(f => f.path === selectedFile.path)
        if (updatedFile) {
          const content = await window.electron.readFile(updatedFile.path)
          setSelectedFile({ ...updatedFile, content })
        } else {
          // File no longer exists in new folder
          setSelectedFile(null)
          setShowEditor(false)
        }
      }
    }
  }

  const handleFileSelect = async (file) => {
    if (file.type === 'file') {
      const content = await window.electron.readFile(file.path)
      setSelectedFile({ ...file, content })
      setShowEditor(true)
    }
  }

  const handleSaveFile = async (filePath, content) => {
    const result = await window.electron.writeFile({ filePath, content })
    if (result.success) {
      // Refresh tree and content
      handleSelectFolder(folderPath)
    } else {
      alert('Save failed: ' + result.error)
    }
  }

  return (
    <div className="flex flex-col h-screen w-full overflow-hidden bg-zinc-950 text-zinc-100 font-sans selection:bg-emerald-500/30">
      <Header 
        folderPath={folderPath} 
        onSelectFolder={() => handleSelectFolder()} 
        onToggleSettings={() => setIsSettingsOpen(true)}
        onToggleView={(v) => setView(v)}
        currentView={view}
      />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar 
          tree={tree} 
          onFileSelect={handleFileSelect} 
          selectedFilePath={selectedFile?.path}
        />
        <main className="flex-1 flex overflow-hidden relative">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 via-transparent to-blue-500/5 pointer-events-none" />
          
          {/* Chat Pane */}
          <div 
            className="flex flex-col border-r border-zinc-800/50 relative"
            style={{ width: showEditor ? `${chatWidth}px` : '100%' }}
          >
            {view === 'chat' ? (
              <Chat 
                messages={messages}
                setMessages={setMessages}
                selectedFile={selectedFile} 
                flatList={flatList} 
                config={config}
                onRefreshTree={() => handleSelectFolder(folderPath)}
                onToggleModel={handleToggleModel}
              />
            ) : (
              <DocView 
                folderPath={folderPath}
                flatList={flatList}
                config={config}
              />
            )}

            {/* Resize Handle */}
            {showEditor && (
              <div 
                onMouseDown={startResizing}
                className={`absolute top-0 -right-1 w-2 h-full cursor-col-resize z-50 hover:bg-emerald-500/30 transition-colors ${isResizing ? 'bg-emerald-500/50' : ''}`}
              />
            )}
          </div>

          {/* Editor & Terminal Pane */}
          {showEditor && (
            <div className="flex-1 flex flex-col overflow-hidden bg-zinc-950 min-w-0">
              <div className="flex-1 overflow-hidden">
                <Editor 
                  selectedFile={selectedFile} 
                  onSave={handleSaveFile}
                  onClose={() => setShowEditor(false)}
                />
              </div>
              <div className="h-1/3 min-h-[200px]">
                <Terminal folderPath={folderPath} />
              </div>
            </div>
          )}
        </main>
      </div>
      {isSettingsOpen && (
        <Settings 
          config={config} 
          setConfig={setConfig} 
          onClose={() => setIsSettingsOpen(false)} 
        />
      )}
    </div>
  )
}

export default App
