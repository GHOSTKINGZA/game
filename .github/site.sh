#!/usr/bin/env bash
# Puts what goes online into site/. Stops at the first problem, so a broken or incomplete game is never uploaded.
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf site; mkdir site
for f in *.js; do node --check "$f"; done
git ls-files -z | grep -zvE '^\.|^(CLAUDE|FIREBASE|README)\.md$|^PLAY\.bat$|^firebase(-rules)?\.json$|^docs/' | xargs -0 cp --parents -t site
# The three songs are not in this public repository: they are carried over from the site itself. If one is ever missing there, upload it once by hand.
for f in Do_You_Like_Air_Conditioning Still_Life mfc; do curl -sSf --retry 3 -o "site/$f.mp3" "https://pc-build-3d.web.app/$f.mp3"; done
( cd site; sha256sum -c ) <<'S'
c098c56349e7e93653f4f02f1c5fc1ac0f01750093d28b65715d288c28ffbe65  Do_You_Like_Air_Conditioning.mp3
f5c204a7aabe51cb89b2d815a347b1a9d5a071487b832049f5f9e928b220d015  Still_Life.mp3
2964d99d96d1f0b7b2bfe192c7c01999dd26108f72d4adf3c4568f671402075f  mfc.mp3
S
