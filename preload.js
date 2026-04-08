import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electron', {
  selectFolder: () => ipcRenderer.invoke('select-folder'),
  scanFolder: (folderPath) => ipcRenderer.invoke('scan-folder', folderPath),
  readFile: (filePath) => ipcRenderer.invoke('read-file', filePath),
  writeFile: (data) => ipcRenderer.invoke('write-file', data),
  queryLLM: (data) => ipcRenderer.invoke('query-llm', data),
  getFileAnalysis: (data) => ipcRenderer.invoke('get-file-analysis', data),
  generateDiagram: (data) => ipcRenderer.invoke('generate-diagram', data),
  getMetrics: (data) => ipcRenderer.invoke('get-metrics', data),
  semanticSearch: (data) => ipcRenderer.invoke('semantic-search', data),
  getConfig: () => ipcRenderer.invoke('get-config'),
  saveConfig: (config) => ipcRenderer.invoke('save-config', config),
  executeCommand: (data) => ipcRenderer.invoke('execute-command', data),
  terminalInit: (data) => ipcRenderer.invoke('terminal-init', data),
  terminalInput: (data) => ipcRenderer.send('terminal-input', data),
  terminalResize: (data) => ipcRenderer.invoke('terminal-resize', data),
  onTerminalOutput: (callback) => ipcRenderer.on('terminal-output', (event, data) => callback(data)),
  onMetricsProgress: (callback) => {
    const listener = (event, data) => callback(data)
    ipcRenderer.on('metrics-progress', listener)
    return () => ipcRenderer.removeListener('metrics-progress', listener)
  }
})
