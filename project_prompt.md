You are an expert full-stack architect, Electron engineer, and AI systems developer. 
Generate a complete production-ready Electron desktop application called "CodeSage Navigator."

Purpose of the application:
A local desktop tool that analyzes any folder on the user’s machine and acts as an “AI Explain My Codebase” Explorer. The application must run fully locally, access the filesystem directly, never upload files, and must be built with Electron (Node.js in the main process and HTML/JS or React in the renderer). The backend logic must run in the Electron main process using Node’s filesystem APIs.

====================================================================
CORE FEATURES
====================================================================

1. Select Local Folder
   - User selects any directory on their machine.
   - Application scans the directory recursively.
   - Detects file paths, file content, file sizes, and file types.
   - Exclude binary files, images, build/output folders.
   - Display complete folder structure in a left-side panel.

2. Code Parsing and Indexing
   - Use Node filesystem APIs to read all files.
   - Break large files into chunks for processing.
   - Create metadata for each file.
   - Store index in memory or a lightweight local DB.

3. AI Chat About Codebase (RAG-based)
   - Right panel contains a chat interface.
   - User can ask questions like:
       • Explain this file
       • Explain project structure
       • Find bugs
       • Summarize the entire codebase
       • Show data flow
   - Application retrieves relevant file chunks and forwards them to an AI model.
   - Implement a RAG pipeline.

4. File Explanation
   - User clicks a file in the sidebar.
   - Application loads file contents.
   - AI generates:
       • summary
       • architecture analysis
       • important functions
       • potential issues
       • improvements

5. Search System
   - Standard keyword search across files.
   - AI semantic search:
       • “Where is authentication implemented?”
       • “Where are DB queries executed?”

6. Documentation Generator
   - Auto-generate:
       • README.md
       • Architecture overview
       • API documentation (if applicable)
       • Mermaid diagrams for flows and dependencies

7. Dependency Graph
   - Parse imports and exports.
   - Generate mermaid diagrams showing module relationships.

8. AI Model Integration
   - Must support:
       • Gemini API (primary)
       • Groq API
       • Ollama local models
   - Central model configuration file for API keys and model switching.

====================================================================
TECHNOLOGY REQUIREMENTS
====================================================================

Electron Architecture:
- Main process handles:
    • filesystem access
    • indexing
    • chunking
    • RAG
    • LLM API calls
    • IPC communication

Renderer (Frontend):
- HTML/CSS/JS or React (recommended)
- Clean, modern UI
- Left: file explorer
- Right: chat panel and result display
- Top bar: folder selection, search bar, model selector
- Dark and light theme support

====================================================================
WHAT YOU MUST GENERATE
====================================================================

Provide all of the following clearly and completely:

1. High-level project overview
2. Full folder structure for the Electron project
3. package.json with all required dependencies
4. Electron main process code (main.js or main.ts)
5. Renderer code (React or plain JS) with components:
     - FileExplorer
     - ChatPanel
     - TopBar
     - DocumentationView
6. IPC implementation (main <-> renderer) for:
     - folder selection
     - scanning
     - search
     - file read
     - AI queries
7. Complete file scanning module
8. Code chunking module
9. RAG pipeline implementation
10. LLM API helper supporting:
      - Gemini
      - Groq
      - Ollama
11. AI functions:
      - ExplainFile
      - ExplainCodebase
      - SemanticSearch
      - GenerateDocumentation
      - GenerateDependencyDiagram
12. Mermaid diagram generation helper
13. Config file for API keys and model selection
14. Setup instructions for Gemini, Groq, and Ollama
15. Build and run instructions for the Electron app
16. A professional one-page project summary (markdown)
17. All code should be complete, not pseudocode
18. Add comments to every major function and module
19. Architect the app cleanly and modularly with best practices

====================================================================
OUTPUT FORMAT
====================================================================

Organize your output into the following sections:

1. Project Overview
2. Folder Structure
3. package.json
4. Electron Main Process Code
5. Renderer Code
6. IPC Handlers
7. File Scanner Module
8. Chunking and RAG Logic
9. LLM Integration
10. AI Feature Modules
11. Diagram Generator
12. Search Implementation
13. Config Files
14. Build and Run Instructions
15. Project Summary (Markdown)

Generate the complete working project now with all files fully written and make sure to use latest versions of all to avoid npm warn and other errors while installing, build
