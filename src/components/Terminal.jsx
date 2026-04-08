import React, { useEffect, useRef, useState } from 'react'
import { Terminal as XTerm } from 'xterm'
import { FitAddon } from 'xterm-addon-fit'
import 'xterm/css/xterm.css'
import { Terminal as TerminalIcon, Trash2, AlertCircle } from 'lucide-react'

function Terminal({ folderPath }) {
  const terminalRef = useRef(null)
  const xtermRef = useRef(null)
  const fitAddonRef = useRef(null)
  const socketRef = useRef(null)
  const [error, setError] = useState(null)
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    if (!terminalRef.current || !folderPath) return

    let term
    const socket = new WebSocket('ws://localhost:3001')
    socketRef.current = socket

    socket.onopen = () => {
      setConnected(true)
      console.log('Connected to CodeSage Agent')
      if (term) {
        socket.send(JSON.stringify({
          type: 'terminal-init',
          payload: { cwd: folderPath, cols: term.cols, rows: term.rows }
        }))
      }
    }

    socket.onclose = () => {
      setConnected(false)
      if (term) term.write('\r\n\x1b[31mDisconnected from CodeSage Agent. Is the agent running?\x1b[0m\r\n')
    }

    socket.onerror = (err) => {
      console.error('WebSocket Error:', err)
      if (term) term.write('\r\n\x1b[31mConnection Error: Could not connect to agent at ws://localhost:3001\x1b[0m\r\n')
    }

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data)
      if (data.type === 'terminal-output') {
        if (term) term.write(data.payload)
      }
    }

    try {
      term = new XTerm({
        theme: {
          background: '#09090b',
          foreground: '#e4e4e7',
          cursor: '#10b981',
          selectionBackground: '#10b98133',
          black: '#09090b',
          red: '#ef4444',
          green: '#10b981',
          yellow: '#f59e0b',
          blue: '#3b82f6',
          magenta: '#8b5cf6',
          cyan: '#06b6d4',
          white: '#e4e4e7',
        },
        fontSize: 12,
        fontFamily: 'JetBrains Mono, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
        cursorBlink: true,
        allowProposedApi: true
      })

      const fitAddon = new FitAddon()
      term.loadAddon(fitAddon)
      term.open(terminalRef.current)
      
      setTimeout(() => {
        try {
          fitAddon.fit()
          if (socket.readyState === WebSocket.OPEN) {
            socket.send(JSON.stringify({
              type: 'terminal-init',
              payload: { cwd: folderPath, cols: term.cols, rows: term.rows }
            }))
          }
        } catch (e) {
          console.warn('Terminal fit failed:', e)
        }
      }, 100)

      xtermRef.current = term
      fitAddonRef.current = fitAddon

      term.onData((data) => {
        if (socket.readyState === WebSocket.OPEN) {
          socket.send(JSON.stringify({ type: 'terminal-input', payload: data }))
        }
      })

      const handleResize = () => {
        if (fitAddon && term) {
          try {
            fitAddon.fit()
            if (socket.readyState === WebSocket.OPEN) {
              socket.send(JSON.stringify({
                type: 'terminal-resize',
                payload: { cols: term.cols, rows: term.rows }
              }))
            }
          } catch (e) {}
        }
      }

      window.addEventListener('resize', handleResize)
      
      return () => {
        window.removeEventListener('resize', handleResize)
        if (term) term.dispose()
        if (socket) socket.close()
      }
    } catch (err) {
      console.error('XTerm init error:', err)
      setError(err.message)
    }
  }, [folderPath])

  if (error) {
    return (
      <div className="flex flex-col h-full bg-zinc-950 border-t border-zinc-800 p-4 items-center justify-center text-zinc-500">
        <AlertCircle size={24} className="mb-2 text-red-500/50" />
        <p className="text-xs font-mono text-center">Terminal Load Error: {error}</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full bg-zinc-950 border-t border-zinc-800">
      <div className="flex items-center justify-between px-4 py-2 bg-zinc-900/50 border-b border-zinc-800">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-zinc-400">
            <TerminalIcon size={14} />
            <span className="text-[10px] font-bold uppercase tracking-wider">Terminal</span>
          </div>
          <div className="flex items-center gap-1.5">
             <div className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-red-500'}`} />
             <span className="text-[8px] font-bold uppercase text-zinc-500 tracking-widest">
               {connected ? 'Local Agent Connected' : 'Agent Offline'}
             </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => xtermRef.current?.clear()}
            className="p-1 rounded hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300 transition-colors"
            title="Clear Terminal"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-hidden p-2 bg-zinc-950" ref={terminalRef} />
    </div>
  )
}

export default Terminal
