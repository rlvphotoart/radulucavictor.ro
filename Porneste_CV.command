#!/bin/zsh
set -e
cd -- "$(dirname -- "$0")"
if command -v node >/dev/null 2>&1; then
  RLV_NODE_BIN="$(command -v node)"
else
  RLV_NODE_BIN="/Users/radulucavictor/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node"
fi
if [[ ! -x "$RLV_NODE_BIN" ]]; then
  print 'Este necesar Node.js 20+ pentru previzualizarea locală.'
  read -r 'RLV_REPLY?Apasă Enter pentru închidere.'
  exit 1
fi
"$RLV_NODE_BIN" scripts/build-pages.mjs
print 'Deschide http://127.0.0.1:4173 în browser. Oprire: Ctrl+C.'
"$RLV_NODE_BIN" server.mjs
