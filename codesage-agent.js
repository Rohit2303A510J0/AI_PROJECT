import { WebSocketServer } from 'ws';
import * as pty from 'node-pty';
import os from 'os';
import fs from 'fs/promises';
import path from 'path';

const PORT = process.env.PORT || 3001;
const wss = new WebSocketServer({ port: PORT });

const shell = os.platform() === 'win32' ? 'powershell.exe' : 'bash';

console.log(`CodeSage Agent listening on port ${PORT}`);

wss.on('connection', (ws) => {
  console.log('Client connected');
  let ptyProcess = null;

  ws.on('message', async (message) => {
    try {
      const data = JSON.parse(message);
      const { type, payload } = data;

      switch (type) {
        case 'terminal-init':
          if (ptyProcess) ptyProcess.kill();
          ptyProcess = pty.spawn(shell, [], {
            name: 'xterm-color',
            cols: payload.cols || 80,
            rows: payload.rows || 24,
            cwd: payload.cwd || os.homedir(),
            env: process.env
          });

          ptyProcess.onData((output) => {
            ws.send(JSON.stringify({ type: 'terminal-output', payload: output }));
          });
          break;

        case 'terminal-input':
          if (ptyProcess) ptyProcess.write(payload);
          break;

        case 'terminal-resize':
          if (ptyProcess) ptyProcess.resize(payload.cols, payload.rows);
          break;

        case 'file-read':
          try {
            const content = await fs.readFile(payload.path, 'utf-8');
            ws.send(JSON.stringify({ type: 'file-read-res', payload: { path: payload.path, content } }));
          } catch (err) {
            ws.send(JSON.stringify({ type: 'error', payload: err.message }));
          }
          break;

        case 'file-write':
          try {
            await fs.writeFile(payload.path, payload.content, 'utf-8');
            ws.send(JSON.stringify({ type: 'file-write-res', payload: { success: true, path: payload.path } }));
          } catch (err) {
            ws.send(JSON.stringify({ type: 'error', payload: err.message }));
          }
          break;
        
        case 'file-list':
          try {
            const files = await fs.readdir(payload.path);
            ws.send(JSON.stringify({ type: 'file-list-res', payload: { path: payload.path, files } }));
          } catch (err) {
            ws.send(JSON.stringify({ type: 'error', payload: err.message }));
          }
          break;

        case 'ping':
          ws.send(JSON.stringify({ type: 'pong' }));
          break;
      }
    } catch (err) {
      console.error('Error handling message:', err);
    }
  });

  ws.on('close', () => {
    if (ptyProcess) ptyProcess.kill();
    console.log('Client disconnected');
  });
});
