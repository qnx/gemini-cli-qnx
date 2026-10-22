# Gemini CLI on QNX

Run [Gemini CLI](https://github.com/google-gemini/gemini-cli) on QNX with Node.js 20 or later. This repo contains the QNX launcher; the Gemini CLI bundle is downloaded separately. The selected Gemini release may require a newer Node.js version.

## Install on QNX

Use the published JavaScript bundle. This avoids having to install build tools (like TypeScript and esbuild) or compile native C++ dependencies on QNX.

### 1. Install npm and nodejs

On QNX 8.0, install Node.js and npm via the system package manager:

```sh
sudo apk add nodejs npm
```

### 2. Download the repository and gemini-cli bundle

Run these commands to install gemini-cli source bundle on QNX. Set `VERSION` to the release you want to use or `latest` for current latest stable release.

```sh
cd ~/qnx_workspace
git clone https://github.com/qnx/gemini-qnx.git

mkdir gemini-download && cd gemini-download
VERSION=latest && archive=$(npm pack --ignore-scripts "@google/gemini-cli@$VERSION")
tar -xzf "$archive"
```

### 3. Copy the runtime files

Place `gemini-qnx`, `launcher.js`, `package.json` and `LICENSE` from this repository in `/usr/lib/gemini-cli`. Copy the downloaded `package` directory alongside them:

```sh
sudo mkdir -p /usr/lib/gemini-cli
cd ~/qnx_workspace/gemini-qnx && sudo cp gemini-qnx launcher.js package.json LICENSE /usr/lib/gemini-cli/
cd ~/qnx_workspace/gemini-download && sudo cp -r package /usr/lib/gemini-cli/
```

The folder contents should be as follows:

```text
/usr/lib/gemini-cli/
  gemini-qnx
  launcher.js
  package.json
  LICENSE
  package/
    bundle/
      gemini.js
      ...
```

Make the wrapper executable and link it into your PATH:

```sh
sudo chmod +x /usr/lib/gemini-cli/gemini-qnx
sudo ln -s /usr/lib/gemini-cli/gemini-qnx /usr/bin/gemini-qnx
```

### 4. Disable npm auto-updates

The bundle is updated manually. Merge these fields into the `general` object in `~/.gemini/settings.json`, preserving your other settings. Create the file and its parent directory if they don't exist:

```json
{
  "general": {
    "enableAutoUpdate": false,
    "enableAutoUpdateNotification": false
  }
}
```

### 5. Run

Launch the wrapper to apply the QNX settings:

```sh
gemini-qnx --help
gemini-qnx
```

**Note**: You must use the option "2. Use Gemini API Key" to authenticate Gemini CLI in QNX. For this, sign up or login to your Google AI Studio account and setup a project and an API Key.

## QNX behavior

The wrapper and launcher provide these adaptations:

- Disable memory-based respawning with `GEMINI_CLI_NO_RELAUNCH=1` to avoid the V8 allocation failure observed on the QNX VM.
- Select shell execution through `child_process` with `GEMINI_PTY_INFO=child_process`. Native PTY operations are unavailable.
- Force encrypted file storage in `~/.gemini/gemini-credentials.json` with `GEMINI_FORCE_FILE_STORAGE=true`, bypassing keychain dependencies.
- Prefer IPv4 with `--dns-result-order=ipv4first`, preserving existing
  `NODE_OPTIONS`. This doesn't disable IPv6 or resolve every networking issue.
- Restart on Gemini CLI's exit code `199`, including after folder trust changes.
- Intercept CommonJS loads of `@lydell/node-pty` and `node-pty` to fail explicitly if an interactive terminal is requested.
