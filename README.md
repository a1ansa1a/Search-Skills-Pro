<div align="center">
  <img src="docs/assets/logo.png" alt="SSearch Logo" width="200" height="200"/>
  
  # SSearch

  **SSearch is a lightning-fast, local search engine & security scanner for AI Agent Skills.** <br>Instantly discover, filter, and audit your local AI agent toolkits with a sleek UI, static code analysis, and multi-view layouts. Built specifically for developers running local AI agents.
  
  <br/>

  [![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
  [![Node.js](https://img.shields.io/badge/Node.js-%3E%3D20.0-green.svg)](https://nodejs.org/)
  [![React](https://img.shields.io/badge/React-18-blue.svg)](https://reactjs.org/)

</div>

---

## 🧐 Why SSearch? (The Problem it Solves)

If you are building or managing local AI Agents, you likely have a directory filled with markdown (`.md`), JavaScript (`.js`), or TypeScript (`.ts`) "Skills" that give your agents capabilities. 

As your project grows, managing hundreds of skills becomes a nightmare:
- *What did this skill do again?*
- *Is this community-downloaded skill actually safe to run?*
- *Does this skill execute dangerous shell commands like `rm -rf`?*

**SSearch solves the "skill clutter" problem.** It indexes your skills for instant, sub-millisecond search, while its intelligent Static Analysis Engine automatically scans your skills for security risks *before* you deploy them to your agent.

## ✨ Key Features

- ⚡ **Lightning Fast Search**: Powered by `MiniSearch`, instantly query titles, descriptions, and deep file contents across your entire library.
- 🛡️ **Built-in Security Scanner**: Offline static analysis flags unsafe system commands, malicious external URLs, and assigns a risk score (Safe, Unknown, Critical).
- 🎨 **Multi-Modal UI**: Browse your database through detailed **List** views, visual **Grids**, or high-density **Compact** modes.
- 🌙 **Developer-First**: Full dark mode support, keyboard shortcuts (`/` to search), and a minimalist, distraction-free interface.
- ⚙️ **Process Management**: Single-command startup. Run it quietly in the background or interactively in your terminal.

---

## 📸 Screenshots

*(Replace these placeholders with your actual screenshots)*

| Search & Filters | Static Security Analysis |
|:---:|:---:|
| <img src="docs/assets/screenshot-search.png" alt="Search Interface" width="400"/> <br/> *Instantly filter by type, risk, and size across multiple view modes.* | <img src="docs/assets/screenshot-scan.png" alt="Security Scanner" width="400"/> <br/> *Automatic detection of dangerous shell commands and malicious URLs.* |

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v20.0 or higher recommended)
- Git

### Installation

1. Clone the repository:
```bash
git clone https://github.com/YourUsername/SSearch.git
cd SSearch
```

2. Run the automated setup script:
```bash
setup.bat
```

3. **Choose your startup mode**:
   - `[1] Run in Background`: Starts SSearch silently on port 12121. Great for everyday use.
   - `[2] Run in Terminal`: Starts the server in your active terminal, allowing you to see debug logs.

### Usage

Once installed, you can access the UI at:
**http://localhost:12121**

You can also start/stop the engine from any terminal:
```bash
# Start the search engine
SSearch

# Stop the background process
stop.bat
```

---

## 🛡️ Security & Static Analysis Engine

SSearch features a powerful offline scanner designed to protect your local environment from malicious agent skills. When you click **"Scan Skill"**, SSearch analyzes the raw code and markdown using deterministic AST-like pattern matching.

**What it detects:**
- **System Commands:** Identifies calls to `rm`, `curl`, `wget`, `chmod`, etc.
- **External Network Requests:** Highlights hardcoded IPs or suspicious URLs that might exfiltrate data.
- **Token Complexity:** Estimates the token count to help you manage your LLM context window efficiently.

---

## ❓ FAQ

**Q: Does SSearch send my skills to the cloud for analysis?**  
**A:** No. SSearch is 100% offline-first. The search index and security static analysis run completely locally on your machine.

**Q: Can I change the directory it searches in?**  
**A:** Yes. Open the UI, click on the **Settings** icon, and you can point SSearch to any absolute or relative path containing your skills.

**Q: Does it support dark mode?**  
**A:** Yes, fully supported and automatically synced with your system preferences.

---

## 🤝 Contributing
Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](https://github.com/YourUsername/SSearch/issues).

## 📄 License
This project is licensed under the [MIT License](LICENSE).
