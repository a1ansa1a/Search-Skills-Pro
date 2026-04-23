<div align="center">
  <img src="docs/assets/logo.png" alt="SSearch Logo" width="200" height="200"/>
  
  # SSearch - Professional Local Skills Engine

  **The ultimate, lightning-fast, secure search engine and local management hub for AI Agent Skills.** <br>Designed for AI developers, researchers, and engineers who manage massive local directories of tools, scripts, and prompts.
  
  <br/>

  [![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
  [![Node.js](https://img.shields.io/badge/Node.js-%3E%3D20.0-green.svg)](https://nodejs.org/)
  [![React](https://img.shields.io/badge/React-18-blue.svg)](https://reactjs.org/)
  [![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-38B2AC.svg)](https://tailwindcss.com/)

</div>

---

## 🧐 Why SSearch? (The "Skill Clutter" Crisis)

As the AI ecosystem shifts toward autonomous local agents (e.g., AutoGPT, Claude Computer Use, custom LLM tools), developers are amassing massive directories of "Skills"—snippets of Markdown (`.md`), JavaScript (`.js`), TypeScript (`.ts`), and Python scripts that give agents their capabilities.

**The pain points:**
1. **Discoverability:** Relying on OS file explorers or basic IDE search to find the exact skill you need is slow and lacks semantic understanding of the skill's purpose.
2. **Security Risks:** Downloading community skills from the internet and granting them execution rights is extremely dangerous.
3. **Context Window Management:** Injecting massive, unoptimized skills into your LLM context causes token bloat and hallucination.

**SSearch is the elegant solution.** It indexes your skills for sub-millisecond search, calculates token constraints, and features a powerful static analysis engine that flags unsafe commands *before* your agent executes them.

---

## 📸 Platform Interface & Experience

SSearch isn't just a backend tool—it features a stunning, state-of-the-art developer interface built with React and Tailwind v4.

<div align="center">
  <img src="Screenshots/screenshot-01.png" alt="SSearch Dashboard" width="800" style="border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);"/>
  <br/>
  <em>The SSearch Main Dashboard featuring real-time indexing and multi-modal views.</em>
</div>

### Extensive UI Gallery

We've designed SSearch to adapt to your workflow. Whether you need high information density or visual focus, the UI delivers.

<table align="center">
  <tr>
    <td align="center">
      <b>Main Dashboard (List View)</b><br/>
      <img src="Screenshots/screenshot-01.png" width="400"/><br/>
      <i>Real-time skill search filtering with relevance sorting in Dark Mode.</i>
    </td>
    <td align="center">
      <b>Main Dashboard (Light Mode)</b><br/>
      <img src="Screenshots/Screenshot%202026-04-23%20025753.png" width="400"/><br/>
      <i>Full support for crisp, readable light aesthetics across all views.</i>
    </td>
  </tr>
  <tr>
    <td align="center">
      <b>Main Dashboard (Grid View)</b><br/>
      <img src="Screenshots/Screenshot%202026-04-23%20025558.png" width="400"/><br/>
      <i>Visual layout emphasizing skill descriptions and security badges.</i>
    </td>
    <td align="center">
      <b>Main Dashboard (Compact View)</b><br/>
      <img src="Screenshots/Screenshot%202026-04-23%20025618.png" width="400"/><br/>
      <i>High-density list optimized for rapid scanning of hundreds of skills.</i>
    </td>
  </tr>
  <tr>
    <td align="center">
      <b>Skill Details Modal</b><br/>
      <img src="Screenshots/Screenshot%202026-04-23%20025509.png" width="400"/><br/>
      <i>Displays raw Markdown and code content with full syntax highlighting.</i>
    </td>
    <td align="center">
      <b>Search Keyword Highlighting</b><br/>
      <img src="Screenshots/Screenshot%202026-04-23%20025724.png" width="400"/><br/>
      <i>Real-time exact text highlighting across the high-density layout.</i>
    </td>
  </tr>
  <tr>
    <td align="center">
      <b>Security Scan (Safe Skill)</b><br/>
      <img src="Screenshots/Screenshot%202026-04-23%20025515.png" width="400"/><br/>
      <i>Shows 0/100 risk score, token usage estimates, and trusted external links.</i>
    </td>
    <td align="center">
      <b>Security Scan (Risky Skill)</b><br/>
      <img src="Screenshots/Screenshot%202026-04-23%20025546.png" width="400"/><br/>
      <i>Flags dangerous shell operations and system state modifications.</i>
    </td>
  </tr>
  <tr>
    <td align="center">
      <b>Directory Settings</b><br/>
      <img src="Screenshots/Screenshot%202026-04-23%20025650.png" width="400"/><br/>
      <i>Manage multiple indexed skill directories and trigger auto-discovery.</i>
    </td>
    <td align="center">
      <b>Add Skill Interface</b><br/>
      <img src="Screenshots/Screenshot%202026-04-23%20025644.png" width="400"/><br/>
      <i>Supports drag-and-drop file uploads or importing skills directly from URLs.</i>
    </td>
  </tr>
</table>

---

## ✨ Core Technical Capabilities

### ⚡ Sub-Millisecond Search Engine
- Powered by `MiniSearch` running entirely in memory.
- **Weighted Querying:** Title matches are boosted `4x`, descriptions `2.5x`, and tags `2x` to ensure the most relevant skills surface first.
- **Fuzzy Matching:** Built-in typo tolerance (`fuzzy: 0.2`) combined with prefix matching.

### 🛡️ Automated Static Security Analysis (AST-Like)
Never run a blind community script again. The built-in scanner parses the raw code and markdown of your skills to detect:
- **Critical Shell Commands:** Flags `rm -rf`, `chmod`, `chown`, system execution hooks, etc.
- **Network Exfiltration Risks:** Detects `curl`, `wget`, hardcoded IP addresses, and unknown outbound URLs.
- **Risk Assessment Scoring:** Automatically labels skills as `Safe`, `Unknown`, or `Critical`.

### 🎨 Developer-First UI/UX
- **Multi-Modal Views:** Seamlessly toggle between List, Grid, and Compact views. Preferences are saved persistently via `localStorage`.
- **Skeleton Loaders:** Smooth, non-blocking asynchronous data fetching.
- **Deep Dark Mode Integration:** Built specifically using the latest Tailwind CSS v4 `@custom-variant dark` specifications.

---

## 🏗️ Architecture & Stack

SSearch is built as a lightweight, decoupled web application designed to run persistently in the background.

- **Backend:** Node.js + Express.
  - Custom file-system crawler utilizing asynchronous `fs/promises`.
  - In-memory search indexing for zero-latency lookups.
  - Gray-matter markdown parsing for YAML frontmatter extraction.
- **Frontend:** React 18 + Vite + TypeScript.
  - Tailwind CSS v4 for utility-first styling.
  - Lucide React for crisp, scalable iconography.
  - Fully responsive, mobile-friendly design.
- **Packaging:** Windows `.bat` scripts for seamless process lifecycle management.

---

## 🚀 Installation & Deployment

### Prerequisites
- [Node.js](https://nodejs.org/) (v20.0 or higher)
- Git

### Quick Setup

1. **Clone the repository:**
```bash
git clone https://github.com/a1ansa1a/Search-Skills-Pro.git
cd Search-Skills-Pro
```

2. **Run the Initialization Script:**
```bash
setup.bat
```
*The setup script automatically detects your Node.js version, installs all backend and frontend dependencies, compiles the production build, and registers the global command.*

3. **Choose your Execution Mode:**
   - `[1] Run in Background`: Starts SSearch silently on port `12121` as a background daemon. Ideal for standard daily use.
   - `[2] Run in Terminal`: Starts the server interactively. Debug logs, index operations, and scan events will stream directly to your terminal.

---

## 💻 Usage & Workflows

### Accessing the Engine
Once running, the UI is available immediately at:
**http://localhost:12121**

### Lifecycle Management
- **Start:** You can start the engine anywhere using the global command:
  ```bash
  SSearch
  ```
- **Stop:** To safely kill the background node processes and free port `12121`, simply run:
  ```bash
  stop.bat
  ```

---

## ❓ Frequently Asked Questions (FAQ)

**Q: Does SSearch send my skills to the cloud or use an external API?**  
**A:** Absolutely not. SSearch is a 100% offline-first application. Your code, API keys, and proprietary skills never leave your local machine. The security scanner is a local static analyzer.

**Q: How do I change the directory it scans?**  
**A:** You can modify the root scan directory directly in the UI settings or by editing the `DIR_TO_SCAN` environment variable. SSearch will recursively map all subdirectories.

**Q: Can I use it on macOS or Linux?**  
**A:** The core Node.js application is fully cross-platform. The `.bat` scripts are Windows-specific, but you can easily start the app on bash/zsh by running `npm start` in the server directory and `npm run preview` in the client directory.

---

## 🤝 Contributing

SSearch is open-source and community-driven. If you are an AI developer looking to improve agent tooling, we welcome your contributions!
1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---
*Built with ❤️ for the AI Developer Community.*
