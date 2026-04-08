# CodeSage Navigator

CodeSage Navigator is an advanced AI-powered codebase exploration and analysis tool. It provides developers with deep insights into their projects through semantic search, dependency mapping, and comprehensive health metrics.

## Key Features

- **Semantic Code Search**: Find relevant code snippets and understand functionality using RAG (Retrieval-Augmented Generation).
- **Interactive Diagrams**: Visualize project architecture and dependency networks using Mermaid.js with zoom and pan capabilities.
- **Deep Project Metrics**: Analyze code quality, duplicate code, maintainability, and security vulnerabilities.
- **Project Health Dashboard**: Get a high-level overview of your project's DNA, including documentation coverage and testing status.
- **Integrated Terminal**: Run shell commands directly within the application environment.

## Tech Stack

- **Frontend**: React, Tailwind CSS, Lucide Icons
- **Desktop**: Electron
- **AI/LLM**: Google Gemini API, Groq
- **Utilities**: Fast-glob, Mermaid, Node-pty

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- API Keys for Gemini or Groq (configurable in Settings)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/codesage-navigator.git
   cd codesage-navigator
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Setup environment variables:
   ```bash
   cp .env.example .env
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

## Project Structure

- `src/components`: UI components (Chat, DocView, Editor, etc.)
- `src/lib`: Core logic for LLM, RAG, Metrics, and Scanning.
- `main.js`: Electron main process.
- `preload.js`: Electron bridge.

## Contributing

We welcome contributions! Please see our contributing guidelines for more details.

