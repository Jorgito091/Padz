# Node 22 only for this project, inside .tools/ (ignored by git). Nothing else on the computer changes.
# Use it from the repository root, in each new terminal:  source scripts/node-env.sh
# To remove it, delete .tools/
padz_node_env() {
  root=$(git rev-parse --show-toplevel) || return 1
  tools="$root/.tools"
  if [ ! -x "$tools/node/bin/node" ]; then
    case "$(uname -s)-$(uname -m)" in
      Darwin-arm64) platform=darwin-arm64 ;;
      Darwin-x86_64) platform=darwin-x64 ;;
      Linux-x86_64) platform=linux-x64 ;;
      Linux-aarch64) platform=linux-arm64 ;;
      *) echo "Install Node 22 from https://nodejs.org"; return 1 ;;
    esac
    url=https://nodejs.org/dist/latest-v22.x
    tmp="$tools/download"
    rm -rf "$tmp" && mkdir -p "$tmp" || return 1
    curl -fsSL "$url/SHASUMS256.txt" -o "$tmp/sums" || return 1
    file=$(awk '{print $2}' "$tmp/sums" | grep -- "-$platform.tar.gz$")
    echo "Downloading $file..."
    curl -fsSL "$url/$file" -o "$tmp/$file" || return 1
    (cd "$tmp" && grep " $file\$" sums | { shasum -a 256 -c - 2>/dev/null || sha256sum -c -; }) || {
      echo "The download is damaged. Try again."; rm -rf "$tmp"; return 1; }
    tar -xzf "$tmp/$file" -C "$tmp" || return 1
    rm -rf "$tools/node" && mv "$tmp/${file%.tar.gz}" "$tools/node" && rm -rf "$tmp" || return 1
  fi
  export PATH="$tools/node/bin:$PATH"
  export npm_config_cache="$tools/npm-cache"
  export PLAYWRIGHT_BROWSERS_PATH="$tools/browsers"
  echo "Node $(node --version) ready in this terminal."
}
padz_node_env
