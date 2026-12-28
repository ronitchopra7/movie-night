#!/bin/zsh
cd "${0:A:h}"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if [[ ! -d node_modules ]]; then npm ci || exit 1; fi
( for i in {1..60}; do
  if curl -fsS http://127.0.0.1:3000 2>/dev/null | grep -q NOCTURNAL; then
    open http://127.0.0.1:3000
    break
  fi
  sleep 1
done ) &
npm run dev -- --hostname 127.0.0.1 --port 3000
