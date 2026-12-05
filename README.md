<div align="center">

<img src="assets/hero.svg" alt="Nitro Code, an AI coding agent for your desktop" width="100%"/>

<p>
  <img alt="platform" src="https://img.shields.io/badge/platform-Windows%2010%2F11%20(built)-e11d2e?style=for-the-badge&logo=windows&logoColor=white">
  <img alt="version" src="https://img.shields.io/badge/version-2.4.4%20pre--release-b91c1c?style=for-the-badge">
  <img alt="licence" src="https://img.shields.io/badge/licence-MIT-111111?style=for-the-badge">
  <img alt="languages" src="https://img.shields.io/badge/UI-Arabic%20%7C%20English-7f1d1d?style=for-the-badge">
</p>

<p>
  <a href="https://nitro-code.web.app"><b>Website</b></a> &nbsp;|&nbsp;
  <a href="https://github.com/instinctai-dev/nitrocode-desktop/releases/tag/nitro-code-v2.4.4-win-1"><b>Download for Windows</b></a> &nbsp;|&nbsp;
  <a href="#what-it-can-do"><b>What it can do</b></a> &nbsp;|&nbsp;
  <a href="#install-windows-10-or-11-64-bit"><b>Install</b></a>
</p>

<img src="assets/app-window.svg" alt="Nitro Code working on a demo project: the agent builds a bakery landing page and lists the files it made" width="100%"/>

<sub>Real capture of Nitro Code (Linux web build, built-in free model, demo project). The window frame and glow are drawn around the capture.</sub>

</div>

## What it is

Nitro Code is a desktop app where an AI agent reads your project, writes and edits code, runs commands, and works through a task with you. You pick the model and bring your own provider key. Nothing is shipped inside the app and nothing is sent to a Nitro server.

## What it can do

Nitro Code is not autocomplete. You give it a job and it works through the job like an assistant would.

- **Builds whole projects.** Describe what you want ("a landing page for a bakery", "a small API with a login") and the agent creates the folders and files, writes the code and wires it together in your project folder.
- **Executes tasks, not just suggestions.** It edits your files, runs commands in a terminal (install packages, run tests, start a build) and reads the output to decide the next step.
- **Plans, then works through the plan.** For bigger jobs it lays out the steps, goes through them one by one, fixes what breaks along the way and tells you what it did when it finishes.
- **Works while you do something else.** Start a session, leave it running and come back to the result. Sessions and their history are kept on disk, so you can pick a project up again later.
- **You stay in control.** It can ask your permission before sensitive actions such as running commands, and you decide how much to allow. How far a task gets depends on the model and key you connect, and complex jobs may still need a second pass from you.

## Features

- **Arabic first, with full right-to-left layout.** The app opens in Arabic by default and switches to English in settings.
- **Your own keys.** Add OpenRouter and 75+ other providers (Claude, GPT, Gemini and more) from inside the app. Keys stay on your machine.
- **Several accounts per provider.** Add more than one key for the same provider and switch between them by hand from the Accounts menu. There is no automatic rotation.
- **Drag and drop files.** Drop files anywhere on the window and they attach to the message box. Each attachment has its own remove button.
- **Skills built in.** On first launch Nitro Code installs 17 ready-made skills: planning, writing plans, systematic debugging, verification before completion, frontend design, web app testing, PDF work, Arabic RTL PDFs, Supabase row level security, shipping workflow, free hosting picker, Cloudflare Pages PWA, secrets safety, signature audit trail, app polish, brainstorming and a skill creator. Skills you edit or delete are never put back.
- **Red theme and the Nitro Code robot icon.** Red send button, the Nitro Code wordmark and the robot icon for the window, taskbar and installer. The icon is in the source and in new builds; the currently published installer (build 2) was built before the icon change and still shows the older icon.
- **Light, dark or system theme** from Settings.
- **Real desktop app.** Windows installer, its own window and taskbar icon, projects and sessions kept on disk.

## Screenshots

Every image below is a real capture of the app at 2x in a live session, nothing staged and nothing drawn: the built-in
free model was asked to build a small bakery landing page and wrote `index.html` and `style.css` in a scratch project
folder. The captures come from the app's web build, which is the same UI the desktop window loads, so there is no
desktop window frame around them.

| A new session in a real project folder | A prompt typed, ready to send |
| --- | --- |
| <img src="docs/screenshots/session-new.png" width="440"> | <img src="docs/screenshots/session-typed.png" width="440"> |

| The agent's answer, with the files it wrote | The message box at 2x: the prompt typed, send red and ready |
| --- | --- |
| <img src="docs/screenshots/session-answer.png" width="440"> | <img src="docs/screenshots/composer-send.png" width="440"> |

| Projects and sessions | Arabic, right to left |
| --- | --- |
| <img src="docs/screenshots/navigation.png" width="440"> | <img src="docs/screenshots/arabic-rtl.png" width="440"> |

## Install (Windows 10 or 11, 64-bit)

1. Open the [latest release](https://github.com/instinctai-dev/nitrocode-desktop/releases) and download `nitro-code-win-x64.exe`.
2. Run it. The installer is not code-signed yet, so Windows SmartScreen may warn on first run. Choose **More info**, then **Run anyway**.
3. Open **Nitro Code** from the Start menu.
4. Go to **Settings, Providers**, pick a provider, paste your key. Open a project folder and start a session.

The source and the releases are public, so the installer downloads without any extra access.

## Install the CLI (Linux, macOS, or a server)

The same app runs from a terminal: the CLI carries the whole interface and serves it as a local site.

```sh
curl -fsSL https://nitro-code.web.app/install.sh | sh
nitro serve --hostname 127.0.0.1 --port 4096
```

Open http://localhost:4096. To use it from a phone or another machine on your network, serve on `0.0.0.0` instead and open this machine's address.

The installer puts `nitro` in `~/.local/bin`, or wherever `NITRO_INSTALL_DIR` points. Linux and macOS only, because the binary needs glibc: the Termux shell itself cannot run it, but Ubuntu under proot-distro can (below). On Windows, use the installer above; it adds the same `nitro` command to your PATH.

## Run it on a phone (Termux)

The CLI runs on Android inside Ubuntu under proot-distro, not natively. These are the steps that worked on the author's own phone:

```sh
pkg install proot-distro
proot-distro install ubuntu
proot-distro login ubuntu
export TERMUX_VERSION= PREFIX=/usr
apt update && apt install -y curl ca-certificates
curl -fsSL https://nitro-code.web.app/install.sh | sh
export PATH="$HOME/.local/bin:$PATH"
nitro serve --hostname 0.0.0.0 --port 4096
```

`proot-distro install ubuntu` unpacks a whole Ubuntu rootfs: it takes several minutes and prints nothing while it works. Let it finish.

That `export TERMUX_VERSION= PREFIX=/usr` line matters: the installer refuses to run on Android, and a proot login can carry Termux's `TERMUX_VERSION` and `PREFIX` variables straight into Ubuntu, where the installer reads them and stops with the Android message. Clearing them is what lets the install go through.

The installer puts `nitro` in `~/.local/bin` and only prints how to add it to your PATH, it does not change your shell. Export it as shown before running `nitro`.

Then open http://localhost:4096 in the phone's browser. Keep Termux in the foreground while you use it: Android kills the proot when the app goes to the background, and the server dies with it. It runs under proot, so it is slower than on a computer. It has been tried on one Android phone so far: a working path, not a supported platform.

## Good to know

- Windows is the finished build: the installer is tested end to end, including that it adds and removes the `nitro` command. Linux packages are in beta: they install the app and the command, but they have not been tested on a real desktop yet. macOS is coming soon. Automatic updates are not turned on, so new versions are installed by hand from the releases page.
- Every build is unsigned: Windows SmartScreen may warn on first run, and macOS needs right-click, Open.
- The app has been installed, launched and rendered on a clean Windows runner, and the CLI has been started on a clean Linux runner, where it served the interface over HTTP. The screenshots above are real captures of the same UI in its web build, in a live session on the built-in free model. Sending a prompt to a paid provider needs your own key and depends on that provider.
- Your keys are used only to talk to the provider you chose.

## Build it yourself

The GitHub Actions workflows `nitro-build` and `nitro-cli` build the Windows installer and the terminal tarballs (Actions tab, Run workflow). Source lives in `packages/`; Nitro Code specific changes are the brand layer described in [NITRO.md](NITRO.md).

## Credits and licence

Nitro Code is built on the open-source [OpenCode](https://github.com/anomalyco/opencode) project, released under the MIT licence. The original licence and copyright notice are kept in [LICENSE](LICENSE). The upstream project README is preserved in [docs/UPSTREAM-README.md](docs/UPSTREAM-README.md).
