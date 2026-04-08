import { app, BrowserWindow, ipcMain, dialog } from 'electron'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import fs from 'node:fs/promises'
import { exec } from 'node:child_process'
import * as pty from 'node-pty'
import os from 'node:os'
import { scanner } from './src/lib/scanner.js'
import { chunker } from './src/lib/chunker.js'
import { rag } from './src/lib/rag.js'
import { llm } from './src/lib/llm.js'
import { diagrams } from './src/lib/diagrams.js'
import { metrics } from './src/lib/metrics.js'
import dotenv from 'dotenv'

// Load initial config
dotenv.config({ path: '.env.example' })

const __dirname = path.dirname(fileURLToPath(import.meta.url))

let mainWindow

const shell = os.platform() === 'win32' ? 'powershell.exe' : 'bash'
let ptyProcess = null

ipcMain.on('terminal-input', (event, data) => {
  if (ptyProcess) {
    ptyProcess.write(data)
  }
})

ipcMain.handle('terminal-init', (event, { cwd }) => {
  if (ptyProcess) {
    try {
      ptyProcess.kill()
    } catch (e) {}
  }

  ptyProcess = pty.spawn(shell, [], {
    name: 'xterm-color',
    cols: 80,
    rows: 24,
    cwd: cwd || os.homedir(),
    env: process.env
  })

  ptyProcess.onData((data) => {
    if (mainWindow) {
      mainWindow.webContents.send('terminal-output', data)
    }
  })

  return { success: true }
})

ipcMain.handle('terminal-resize', (event, { cols, rows }) => {
  if (ptyProcess) {
    try {
      ptyProcess.resize(cols, rows)
    } catch (e) {}
  }
})

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      preload: path.join(__dirname, 'dist-electron/preload.mjs'),
      nodeIntegration: false,
      contextIsolation: true,
    },
    titleBarStyle: 'hiddenInset',
    backgroundColor: '#09090b',
  })

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL)
  } else {
    mainWindow.loadFile('dist/index.html')
  }

  mainWindow.maximize()
}

app.whenReady().then(createWindow)

ipcMain.handle('get-config', async () => {
  try {
    const content = await fs.readFile('.env.example', 'utf-8')
    const config = dotenv.parse(content)
    return {
      geminiApiKey: config.VITE_GEMINI_API_KEY || '',
      groqApiKey: config.VITE_GROQ_API_KEY || '',
    }
  } catch (err) {
    return { geminiApiKey: '', groqApiKey: '' }
  }
})

ipcMain.handle('save-config', async (event, config) => {
  try {
    const lines = [
      `VITE_GEMINI_API_KEY="${config.geminiApiKey || ''}"`,
      `VITE_GROQ_API_KEY="${config.groqApiKey || ''}"`,
    ]
    await fs.writeFile('.env.example', lines.join('\n'), 'utf-8')
    process.env.VITE_GEMINI_API_KEY = config.geminiApiKey
    process.env.VITE_GROQ_API_KEY = config.groqApiKey
    return { success: true }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('select-folder', async () => {
  const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory'],
  })
  if (canceled) return null
  return filePaths[0]
})

ipcMain.handle('scan-folder', async (event, folderPath) => {
  return await scanner.scan(folderPath)
})

ipcMain.handle('read-file', async (event, filePath) => {
  try {
    return await fs.readFile(filePath, 'utf-8')
  } catch (error) {
    console.error('Error reading file:', error)
    return null
  }
})

ipcMain.handle('write-file', async (event, { filePath, content }) => {
  try {
    await fs.writeFile(filePath, content, 'utf-8')
    return { success: true }
  } catch (error) {
    console.error('Error writing file:', error)
    return { success: false, error: error.message }
  }
})

ipcMain.handle('execute-command', async (event, { command, cwd }) => {
  return new Promise((resolve) => {
    exec(command, { cwd }, (error, stdout, stderr) => {
      resolve({
        success: !error,
        stdout,
        stderr,
        error: error ? error.message : null
      })
    })
  })
})

ipcMain.handle('query-llm', async (event, { prompt, model, config }) => {
  return await llm.query(prompt, model, config)
})

ipcMain.handle('get-file-analysis', async (event, { query, filePath, content, model, config }) => {
  const prompt = `You are CodeSage, an expert developer.
Target File: ${filePath}
User Query: "${query || 'Analyze this file'}"

Content:
${content}

INSTRUCTIONS:
1. If the user is asking for an analysis, provide: Summary, Architecture, Key Functions, and Improvements.
2. If the user is asking for a change, fix, or update (e.g., "add comments", "refactor", "fix bug"), you MUST provide the full updated file content in this EXACT format:
\`\`\`file:${filePath}
[FULL UPDATED CONTENT]
\`\`\`
3. Always explain your changes in words before or after the code block.`
  return await llm.query(prompt, model, config)
})

ipcMain.handle('generate-diagram', async (event, { folderPath, files }) => {
  return await diagrams.generate(folderPath, files)
})

ipcMain.handle('get-metrics', async (event, { folderPath, files }) => {
  return await metrics.analyze(folderPath, files, (progressInfo) => {
    if (mainWindow) {
      mainWindow.webContents.send('metrics-progress', progressInfo)
    }
  })
})

ipcMain.handle('semantic-search', async (event, { query, files, model, config }) => {
  const chunks = await chunker.processFiles(files)
  const relevantChunks = await rag.retrieve(query, chunks)
  const prompt = `You are CodeSage, an advanced AI for codebase exploration.
Query: "${query}"

Context:
${relevantChunks.map(c => `File: ${c.path}\nContent: ${c.text}`).join('\n\n')}

INSTRUCTIONS:
1. Explain your reasoning and the suggested solution in words.
2. If the user wants a code update, fix, or implementation (e.g., "give me the code", "apply the fix", "update the file", "how do I change X to Y"), you MUST provide the full file content in a \`\`\`file:path/to/file\`\`\` block.
3. Use the EXACT file path provided in the context.
4. If you suggest changes to multiple files, provide a separate \`\`\`file:...\`\`\` block for each.`
  return await llm.query(prompt, model, config)
})
