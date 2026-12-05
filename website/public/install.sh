#!/bin/sh
# Nitro Code CLI installer.
#
#   curl -fsSL https://nitro-code.web.app/install.sh | sh
#
# Downloads the nitro command for this machine, puts it in ~/.local/bin, and prints how to start the UI.
# Set NITRO_INSTALL_DIR to install somewhere else, or NITRO_VERSION to install a specific tag.
set -eu

BASE_URL="https://github.com/instinctai-dev/nitrocode-desktop/releases/download"
LATEST_URL="https://nitro-code.web.app/cli-latest.txt"
INSTALL_DIR="${NITRO_INSTALL_DIR:-$HOME/.local/bin}"

say() { printf '%s\n' "$*"; }
die() { printf 'error: %s\n' "$*" >&2; exit 1; }

need() {
  command -v "$1" >/dev/null 2>&1 || die "$1 is required and was not found"
}

need curl
need tar
need uname

os=$(uname -s)
case "$os" in
  Linux) os_name="linux" ;;
  Darwin) os_name="darwin" ;;
  *) die "unsupported system: $os (this installer covers Linux and macOS; Windows uses the .exe installer from the download page)" ;;
esac

machine=$(uname -m)
case "$machine" in
  x86_64 | amd64) arch="x64" ;;
  aarch64 | arm64) arch="arm64" ;;
  *) die "unsupported architecture: $machine" ;;
esac

# The binary is built for glibc Linux and macOS. Android is not glibc, so it cannot run in the Termux shell itself,
# but it does run inside Ubuntu under proot-distro. Point at that path instead of half-installing.
is_termux=no
if [ -n "${TERMUX_VERSION:-}" ]; then is_termux=yes; fi
case "${PREFIX:-}" in
  *com.termux*) is_termux=yes ;;
esac
if [ "$os_name" = "linux" ] && [ "$is_termux" = "yes" ]; then
  say "Termux cannot run the nitro binary directly: Android is not glibc."
  say ""
  say "It does run inside Ubuntu under proot-distro. In Termux:"
  say "  pkg install proot-distro"
  say "  proot-distro install ubuntu   (several minutes, no output)"
  say "  proot-distro login ubuntu"
  say "  export TERMUX_VERSION= PREFIX=/usr"
  say "  apt update && apt install -y curl ca-certificates"
  say "  curl -fsSL https://nitro-code.web.app/install.sh | sh"
  say "  export PATH=\"\$HOME/.local/bin:\$PATH\""
  say "  nitro serve --hostname 0.0.0.0 --port 4096"
  say ""
  say "The export line stops this check firing again inside Ubuntu, and the PATH line is"
  say "needed because the installer only prints that advice. Keep Termux in the"
  say "foreground while it runs: Android kills the proot in the background."
  say ""
  say "Then open http://localhost:4096 in the phone's browser."
  say "Full steps: https://github.com/instinctai-dev/nitrocode-desktop#run-it-on-a-phone-termux"
  exit 1
fi

if [ -n "${NITRO_VERSION:-}" ]; then
  tag="$NITRO_VERSION"
else
  tag=$(curl -fsSL "$LATEST_URL" | tr -d '[:space:]')
  [ -n "$tag" ] || die "could not read the current version from $LATEST_URL"
fi

asset="nitro-cli-${os_name}-${arch}.tar.gz"
url="$BASE_URL/$tag/$asset"

say "Installing Nitro Code CLI $tag ($os_name $arch)"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
curl -fsSL "$url" -o "$tmp/$asset" || die "download failed: $url"
tar -C "$tmp" -xzf "$tmp/$asset"
[ -f "$tmp/nitro" ] || die "the archive did not contain the nitro command"
mkdir -p "$INSTALL_DIR"
mv "$tmp/nitro" "$INSTALL_DIR/nitro"
chmod 755 "$INSTALL_DIR/nitro"

say ""
say "Installed: $INSTALL_DIR/nitro"
"$INSTALL_DIR/nitro" --version || die "the nitro command did not run"

case ":$PATH:" in
  *":$INSTALL_DIR:"*) ;;
  *)
    say ""
    say "Add it to your PATH for new shells:"
    say "  echo 'export PATH=\"$INSTALL_DIR:\$PATH\"' >> ~/.profile"
    ;;
esac

say ""
say "Start the app as a local site, then open http://localhost:4096 in a browser:"
say "  nitro serve --hostname 127.0.0.1 --port 4096"
say ""
say "To use it from another device on your network, serve on 0.0.0.0 instead and open this machine's address."
