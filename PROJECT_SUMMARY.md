# CodeSage Navigator - Project Summary

CodeSage Navigator is a production-ready Electron application designed for local codebase exploration and AI-assisted analysis. It leverages advanced LLM capabilities while ensuring data privacy by operating directly on the local filesystem.

## 🚀 Key Features

- **Local Folder Scanning:** Deep recursive scanning of any local directory with automatic exclusion of binary and build files.
- **RAG-Powered AI Chat:** A Retrieval-Augmented Generation pipeline that provides context-aware answers by indexing relevant code snippets.
- **Deep File Analysis:** Automatic generation of summaries, architecture insights, and code improvement suggestions for individual files.
- **CodeSage Local Agent:** A standalone WebSocket-based backend for high-performance terminal operations and filesystem tasks.
- **Dependency Mapping:** Visual representation of module relationships using Mermaid.js diagrams with zoom/pan controls.
- **Multi-LLM Support:** Seamless integration with Google Gemini, Groq (Llama 3), and local Ollama models.
- **Modern UI/UX:** A sleek, responsive interface built with React and Tailwind CSS, featuring dark mode, persistent chat history, and intuitive navigation.

## 🛠 Tech Stack

- **Core:** Electron
- **Backend Agent:** Node.js, WebSocket (ws), Node-pty
- **Frontend:** React, Tailwind CSS, Lucide Icons, Xterm.js
- **Build Tool:** Vite, Electron Forge/Builder
- **LLM Integration:** @google/generative-ai, OpenAI SDK (for Groq)
- **Utilities:** Fast-glob (scanning), Marked (markdown), Mermaid (diagrams)

## 📁 Project Structure

```text
codesage-navigator/
├── main.js             # Electron main process & IPC handlers
├── codesage-agent.js   # Local agent for terminal & FS tasks
├── preload.js          # Secure context bridge
├── package.json        # Dependencies & scripts
├── vite.config.js      # Build configuration
├── src/
│   ├── App.jsx         # Main application state & layout
│   ├── lib/            # Main process core modules (Scanner, Chunker, RAG, LLM)
│   ├── components/     # UI components (Sidebar, Chat, Header, DocView, Settings)
│   └── index.css       # Global styles & Tailwind directives
```

## 🏁 Getting Started

1. **Install Dependencies:**
   ```bash
   npm install
   ```

2. **Start the Local Agent:**
   ```bash
   npm run agent
   ```

3. **Configure AI Models:**
   - Launch the app and click the **Settings** (gear) icon.
   - Choose your provider (Gemini, Groq, or Ollama).
   - Enter your API key or configure the local base URL.

4. **Start the Application:**
   ```bash
   npm start
   ```

5. **Analyze Code:**
   - Click **Select Folder** to index your project.
   - Use the **Sidebar** to browse files.
   - Use the **Chat** panel to ask questions about the entire codebase.
   - Switch to **Docs** view to see dependency diagrams and metrics.

## 🔒 Privacy & Security

CodeSage Navigator is built with a "Local First" philosophy. Code files are read only by the local Electron process and never uploaded to third-party servers, except for the specific snippets sent to your chosen LLM provider via their official APIs.
