#!/bin/sh
# Builds city/ from scratch, with four commits. The author and the dates are
# fixed, so you get the same hashes as in the video. Run it again to start over.
set -e
cd "$(dirname "$0")"

export GIT_AUTHOR_NAME=Byte GIT_AUTHOR_EMAIL=byte@bug.test
export GIT_COMMITTER_NAME=Byte GIT_COMMITTER_EMAIL=byte@bug.test
# Same storage as in the video, whatever your version of git does by default.
export GIT_DEFAULT_HASH=sha1 GIT_DEFAULT_REF_FORMAT=files

save() { # save <folder in steps/> <hour> <message>
  cp -R "steps/$1/." city/
  export GIT_AUTHOR_DATE="2026-12-20T$2:00:00+0000"
  export GIT_COMMITTER_DATE="$GIT_AUTHOR_DATE"
  git -C city add -A
  git -C city -c commit.gpgsign=false commit -q -m "$3"
}

rm -rf city
git init -q -b main city
git -C city config core.autocrlf false
save 1-empty-sky 11 "Empty sky"
save 2-skyline 12 "Add the skyline"
save 3-night-train 13 "Add the night train"
save 4-rain 14 "Add the rain"

# Byte, on the moon: a change that nobody committed.
cp sky-with-byte.js city/layers/sky.js

git -C city log --oneline
