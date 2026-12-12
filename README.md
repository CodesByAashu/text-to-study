<div align="center">

# Text To Study

### Turn your study documents into a listening experience.

Upload your notes, textbooks, presentations, and text files. Read topic-organized content, listen sentence by sentence, and follow along with synchronized highlighting.

<p>
  <a href="https://github.com/codesbyaashu"><img src="https://img.shields.io/badge/MADE%20BY-AAYUSH%20MAURYA-7C3AED?style=for-the-badge" alt="Made by Aayush Maurya"></a>
  <img src="https://img.shields.io/badge/PLATFORM-ANDROID%20%7C%20WINDOWS%20%7C%20MACOS%20%7C%20LINUX-2563EB?style=for-the-badge" alt="Supported platforms">
  <img src="https://img.shields.io/badge/STATUS-PERSONAL%20PROJECT-16A34A?style=for-the-badge" alt="Personal project">
</p>

<p>
  <a href="#-features">Features</a> •
  <a href="#-installation">Installation</a> •
  <a href="#-how-to-use">How to use</a> •
  <a href="#-configuration">Configuration</a> •
  <a href="#-troubleshooting">Troubleshooting</a>
</p>

[![GitHub stars](https://img.shields.io/github/stars/codesbyaashu/text-to-study?style=social)](https://github.com/codesbyaashu/text-to-study/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/codesbyaashu/text-to-study?style=social)](https://github.com/codesbyaashu/text-to-study/network/members)
[![GitHub issues](https://img.shields.io/github/issues/codesbyaashu/text-to-study)](https://github.com/codesbyaashu/text-to-study/issues)
[![Last commit](https://img.shields.io/github/last-commit/codesbyaashu/text-to-study)](https://github.com/codesbyaashu/text-to-study/commits/main)

</div>

---

## ✨ What is Text To Study?

**Text To Study** is a self-hosted, local-first web application that turns supported study documents into organized reading topics with text-to-speech playback.

Instead of continuously scrolling through a long document, you can upload it, move between extracted topics, listen to individual sentences, and follow the currently spoken sentence on screen.

It runs on your own device through a local Python server and a web browser. It is not a native Android, Windows, or macOS application.

## 📑 Table of contents

- [Features](#-features)
- [Supported formats and languages](#-supported-formats-and-languages)
- [How it works](#-how-it-works)
- [Requirements](#-requirements)
- [Installation](#-installation)
  - [Android — Termux](#-android--termux)
  - [Windows](#-windows)
  - [macOS](#-macos)
  - [Linux](#-linux)
- [How to use](#-how-to-use)
- [Development mode](#-development-mode)
- [Optional Roman-script transliteration](#-optional-roman-script-transliteration)
- [Where your data is stored](#-where-your-data-is-stored)
- [Project structure](#-project-structure)
- [Troubleshooting](#-troubleshooting)
- [Limitations](#-limitations)
- [Contributing](#-contributing)
- [Author](#-author)

## 🚀 Features

- **Document import:** Upload PDF, DOCX, PPTX, TXT, and legacy DOC/PPT files (the legacy formats need LibreOffice).
- **Text extraction:** Extracts document text and attempts to preserve headings, paragraphs, lists, and tables.
- **Automatic topic grouping:** Splits long content into smaller reading sections.
- **Three reading languages:** English, Hindi, and Urdu voice modes.
- **Text-to-speech:** Generates audio with Microsoft Edge TTS voices.
- **Browser voice fallback:** Uses the browser's Speech Synthesis voices if the online voice service cannot be reached.
- **Sentence highlighting:** Highlights the sentence currently being read.
- **Click-to-play:** Select a sentence to begin playback from that sentence.
- **Playback controls:** Play, pause, restart, previous topic, and next topic.
- **Playback speed:** Cycle through 0.8×, 1×, 1.15×, 1.3×, and 1.5×.
- **Voice selection:** Choose the available male or female voice for the selected language.
- **Volume and text size:** Adjust playback volume and reading text size.
- **Automatic continuation:** Optionally start the next topic when the current topic finishes.
- **Saved preferences and progress:** Remembers settings, language selection, and the last reading position in the browser.
- **Keyboard controls:** Space toggles playback; Left/Right Arrow moves between sentences.
- **Drag and drop:** Drop supported files onto the page to upload them.

## 📚 Supported formats and languages

### Document formats

| Format | Support | Notes |
|---|---:|---|
| PDF | ✅ | Text-based PDFs; scanned/image-only PDFs need OCR, which is not included. |
| DOCX | ✅ | Word documents. |
| PPTX | ✅ | PowerPoint presentations. |
| TXT | ✅ | UTF-8 text is recommended. |
| DOC | ⚙️ Optional | Requires LibreOffice installed and available as `soffice`. |
| PPT | ⚙️ Optional | Requires LibreOffice installed and available as `soffice`. |

### Reading languages

| Language | Edge TTS voice examples |
|---|---|
| English (India) | `en-IN-NeerjaNeural`, `en-IN-PrabhatNeural` |
| Hindi | `hi-IN-SwaraNeural`, `hi-IN-MadhurNeural` |
| Urdu (Pakistan) | `ur-PK-UzmaNeural`, `ur-PK-AsadNeural` |

The browser fallback depends on the voices installed or provided by the user's browser and operating system. Voice availability can therefore differ by device.

## ⚙️ How it works

1. Select or drop a supported document into the app.
2. The Python backend extracts its text and groups it into topics.
3. Choose a document and a topic from the library drawer.
4. Press Play, or select any sentence to start there.
5. The reader highlights the sentence being spoken and saves your reading position.

The frontend is built with TypeScript and Vite. The Python standard-library HTTP server handles document processing, local storage, and text-to-speech requests.

## 💻 Requirements

Install these before running the project:

| Requirement | Recommended version | Purpose |
|---|---|---|
| Python | 3.10 or newer | Backend and document processing |
| Node.js | 20 LTS or newer | Frontend build tools |
| npm | Included with Node.js | Frontend dependencies |
| Git | Current version | Clone the repository |
| Modern browser | Recent Chrome, Firefox, Edge, or Safari | Use the web interface |

An internet connection is needed to install dependencies and generate Microsoft Edge TTS audio. **A VPN is not required.** If the voice service is unavailable on a network, the app attempts to use browser speech synthesis instead.

## 📦 Installation

First, get the project source code. Replace the repository URL below if you have renamed or moved the repository.

```bash
git clone https://github.com/codesbyaashu/text-to-study.git
cd text-to-study
```

Then follow the instructions for your device.

### 📱 Android — Termux

This runs the project locally in Termux and opens it in your Android browser. It is not an APK.

1. Install **Termux** from [F-Droid](https://f-droid.org/packages/com.termux/) or the [official Termux GitHub releases](https://github.com/termux/termux-app/releases). Avoid mixing Termux and its add-ons from different sources.
2. Open Termux and update packages:

```bash
pkg update && pkg upgrade -y
```

3. Install Git, Python, and Node.js:

```bash
pkg install git python nodejs-lts -y
```

If `nodejs-lts` is not available in your Termux repository, use `pkg install nodejs -y` instead.

4. Clone the project:

```bash
git clone https://github.com/codesbyaashu/text-to-study.git
cd text-to-study
```

5. Install Python dependencies:

```bash
python -m pip install -r requirements.txt
```

6. Install frontend dependencies:

```bash
npm install
```

7. Build the frontend and start the local server:

```bash
npm start
```

8. Open this address in your Android browser:

```text
http://127.0.0.1:8765
```

Keep the Termux session running while using the app. To stop the server, return to Termux and press `CTRL + C`.

**Android notes:** Android may stop background processes to save battery. Keep Termux open while listening. Legacy DOC/PPT conversion is not available unless a compatible LibreOffice installation is available, which is not a standard Termux setup.

### 🪟 Windows

1. Install [Python](https://www.python.org/downloads/) (3.10+) and enable **Add Python to PATH** during installation.
2. Install [Node.js LTS](https://nodejs.org/en/download/) and [Git](https://git-scm.com/download/win).
3. Open PowerShell and clone the repository:

```powershell
git clone https://github.com/codesbyaashu/text-to-study.git
cd text-to-study
```

4. Create and activate a Python virtual environment:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
```

If PowerShell blocks activation, allow it for this terminal session only:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\.venv\Scripts\Activate.ps1
```

Alternatively, use Command Prompt:

```cmd
.venv\Scripts\activate.bat
```

5. Install dependencies:

```powershell
py -m pip install -r requirements.txt
npm install
```

6. Build and start:

```powershell
npm start
```

7. Open [http://127.0.0.1:8765](http://127.0.0.1:8765) in your browser.

To use legacy `.doc` or `.ppt` files, install [LibreOffice](https://www.libreoffice.org/download/download-libreoffice/) and make sure `soffice` is available on your PATH.

### 🍎 macOS

1. Install [Node.js LTS](https://nodejs.org/en/download/), [Python](https://www.python.org/downloads/macos/), and [Git](https://git-scm.com/download/mac) if they are not already installed.
2. Open Terminal and clone the repository:

```bash
git clone https://github.com/codesbyaashu/text-to-study.git
cd text-to-study
```

3. Create and activate a virtual environment:

```bash
python3 -m venv .venv
source .venv/bin/activate
```

4. Install dependencies:

```bash
python3 -m pip install -r requirements.txt
npm install
```

5. Build and start:

```bash
npm start
```

6. Open [http://127.0.0.1:8765](http://127.0.0.1:8765) in your browser.

For legacy `.doc` or `.ppt` support, install [LibreOffice](https://www.libreoffice.org/download/download-libreoffice/) and ensure its `soffice` command is available in your shell PATH.

### 🐧 Linux

Install Python 3.10+, Node.js 20 LTS+, npm, and Git using your distribution's package manager or their official installation instructions.

For Ubuntu/Debian, install the system packages:

```bash
sudo apt update
sudo apt install -y git python3 python3-venv python3-pip nodejs npm
```

**Important:** Some distribution repositories provide an older Node.js version. Check it with `node --version`; install Node.js 20 LTS or newer if needed.

Clone the repository:

```bash
git clone https://github.com/codesbyaashu/text-to-study.git
cd text-to-study
```

Create and activate a virtual environment:

```bash
python3 -m venv .venv
source .venv/bin/activate
```

Install dependencies and run:

```bash
python3 -m pip install -r requirements.txt
npm install
npm start
```

Open [http://127.0.0.1:8765](http://127.0.0.1:8765) in your browser.

For legacy `.doc` or `.ppt` support on Ubuntu/Debian, install LibreOffice:

```bash
sudo apt install -y libreoffice
```

On other Linux distributions, install the equivalent LibreOffice package and ensure `soffice` is on PATH.

## 🧭 How to use

1. Start the app and open `http://127.0.0.1:8765`.
2. Select **Add documents** in the library drawer, or drag and drop files onto the page.
3. Select an imported document and choose a topic.
4. Select the language from the top bar.
5. Press Play to listen, or click a sentence to start from it.
6. Open Settings to change voice, volume, text size, and automatic next-topic playback.
7. Use the speed button to cycle through the available playback speeds.

### Keyboard shortcuts

| Key | Action |
|---|---|
| `Space` | Play / pause |
| `←` | Previous sentence |
| `→` | Next sentence |

## 🛠️ Development mode

For frontend development with Vite hot reload, open **two terminals** from the project directory.

**Terminal 1 — Python API:**

```bash
python server.py
```

**Terminal 2 — Vite development server:**

```bash
npm run dev
```

Open the local development URL printed by Vite (normally `http://localhost:5173`). The Vite configuration proxies `/api` requests to the Python server on port `8765`.

To run the production-style local server instead, use:

```bash
npm start
```

This runs the TypeScript check, builds the frontend into `dist/`, and starts the Python server.

## 🔤 Optional Roman-script transliteration

The core application does not require the AI4Bharat transliteration package. If you want the optional Roman-script-to-native-script transliteration support, install it inside your active Python environment:

```bash
python -m pip install -r requirements-roman.txt
```

If this optional package is unavailable or fails to initialize, the backend falls back from transliteration rather than preventing the application from starting. The transliteration package may have additional platform-specific dependencies.

## 🗂️ Where your data is stored

The application stores its data on the device running the Python server:

| Data | Location |
|---|---|
| Extracted document content | `data/docs/` |
| Generated speech audio cache | `data/audio/` |
| Reading preferences and progress | Browser `localStorage` for this app's origin |

The `data/` directory is created automatically and is excluded from Git. Back up this directory if you want to preserve imported document data and generated audio. Browser settings and reading progress are stored separately in browser local storage.

**Network and privacy:** The server binds to `127.0.0.1` and is intended for local use on the same device. Text sent for generated speech is processed through the Edge TTS service, so generating natural-sounding audio requires an internet connection and sends the requested text to that service. The browser speech fallback may work without that service, depending on installed voices. This project does not currently include user accounts, cloud sync, or remote access.

## 📁 Project structure

```text
text-to-study/
├── src/
│   ├── api.ts          # Frontend API requests and uploads
│   ├── dom.ts          # DOM helper
│   ├── main.ts         # Application entry point and UI events
│   ├── player.ts       # Sentence playback and topic navigation
│   ├── reader.ts       # Document rendering and highlighting
│   ├── settings.ts     # UI settings
│   ├── store.ts        # Browser preferences and progress
│   ├── styles.css      # Application styles
│   ├── text.ts         # Sentence splitting and speech text cleanup
│   ├── toast.ts        # Notifications
│   ├── types.ts        # TypeScript types
│   └── voice.ts        # Speech playback and browser fallback
├── .gitattributes
├── .gitignore
├── index.html
├── package.json
├── README.md
├── requirements-roman.txt
├── requirements.txt
├── server.py           # Local Python server and document processing
├── tsconfig.json
└── vite.config.ts
```

## 🧯 Troubleshooting

<details>
<summary><strong>Port 8765 is already in use</strong></summary>

Stop the other process using that port, or start the backend on another port:

```bash
python server.py 8766
```

If using a different port with the Vite development server, update the proxy target in `vite.config.ts` as well.
</details>

<details>
<summary><strong>The page says the frontend has not been built</strong></summary>

Run the frontend install and build steps:

```bash
npm install
npm run build
```

Then restart the server with `npm start`.
</details>

<details>
<summary><strong>Natural voice does not play</strong></summary>

Edge TTS requires internet access. Check your connection and try again. The application attempts to fall back to the browser's built-in speech voices. Browser fallback voice quality and language availability depend on your device.
</details>

<details>
<summary><strong>DOC or PPT files fail to import</strong></summary>

Install LibreOffice and make sure the `soffice` command is available in PATH. Alternatively, save the file as DOCX or PPTX and upload that version.
</details>

<details>
<summary><strong>A PDF imports with no text</strong></summary>

The current extractor reads embedded PDF text. Scanned pages and image-only PDFs require OCR, which is not included in this project. Use a text-based PDF or convert the material to a supported text document first.
</details>

<details>
<summary><strong>Python says a module is missing</strong></summary>

Activate the project's virtual environment (on desktop systems), then run:

```bash
python -m pip install -r requirements.txt
```
</details>

## ⚠️ Limitations

- This is a local web application, not a native mobile or desktop installer.
- The server is designed to bind to localhost (`127.0.0.1`); remote multi-user hosting is not configured.
- Scanned/image-only PDF OCR is not implemented.
- DOC and PPT conversion depends on LibreOffice.
- Edge TTS requires an internet connection; browser fallback depends on system voices.
- Roman-script transliteration is optional and may require additional platform dependencies.
- Installation instructions describe the intended setup; platform/device combinations may need small environment-specific adjustments.

## 🤝 Contributing

Suggestions, bug reports, and improvements are welcome. Please open an issue before making a large change so the scope can be discussed.

1. Fork the repository.
2. Create a branch for your change.
3. Make and test your changes locally.
4. Open a pull request with a clear summary.

## 👨‍💻 Author

**Aayush Maurya**  
GitHub: [@codesbyaashu](https://github.com/codesbyaashu)

If this project is useful to you, consider giving it a ⭐ on GitHub.

---

<div align="center">

**Made for people who would rather listen to their study material.**

[⬆ Back to top](#text-to-study)

</div>
