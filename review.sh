#!/usr/bin/env bash
#
# review.sh — what's changed locally, and what a push would publish.
#
# main is connected to Netlify, so pushing this branch deploys nrdyn.com.
# This is the read-only look before that: nothing here writes, fetches, or
# changes any state.
#
#   ./review.sh            summary — uncommitted work, unpushed commits, files
#   ./review.sh diff       the full diff of everything unpushed
#   ./review.sh files      just the file list, one per line
#   ./review.sh log        unpushed commits with their full messages
#   ./review.sh <path>     the history and diff of one file or directory
#
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")"

# Colour only when writing to a terminal, so piping into grep/less stays clean.
if [ -t 1 ]; then
  CLR=always
  B=$'\033[1m'; DIM=$'\033[2m'; GRN=$'\033[32m'; YEL=$'\033[33m'; RED=$'\033[31m'; O=$'\033[0m'
else
  CLR=never
  B=""; DIM=""; GRN=""; YEL=""; RED=""; O=""
fi
rule() { printf "%s%s%s\n" "$DIM" "$(printf '─%.0s' $(seq 1 "${COLUMNS:-72}"))" "$O"; }
head_() { printf "\n%s%s%s\n" "$B" "$1" "$O"; }

git rev-parse --git-dir >/dev/null 2>&1 || { echo "not a git repo"; exit 1; }

BRANCH=$(git rev-parse --abbrev-ref HEAD)
# Upstream may not exist (new branch, no remote) — fall back to the whole history.
if UP=$(git rev-parse --abbrev-ref --symbolic-full-name '@{u}' 2>/dev/null); then
  RANGE="$UP..HEAD"
  BEHIND=$(git rev-list --count "HEAD..$UP" 2>/dev/null || echo 0)
else
  UP="(no upstream)"; RANGE="HEAD"; BEHIND=0
fi
AHEAD=$(git rev-list --count "$RANGE" 2>/dev/null || echo 0)

case "${1:-summary}" in
  diff)  exec git diff "$RANGE" ;;
  files) git diff --name-only "$RANGE"; git diff --name-only; exit 0 ;;
  log)   exec git log "$RANGE" --stat ;;
  summary) ;;
  *)     # anything else is treated as a path
         head_ "history of $1"
         git log --oneline -- "$1" | head -20
         head_ "uncommitted changes in $1"
         git diff -- "$1"
         exit 0 ;;
esac

# ── where we are ────────────────────────────────────────────────────────────
rule
printf "%sbranch%s   %s\n" "$B" "$O" "$BRANCH"
printf "%supstream%s %s\n" "$B" "$O" "$UP"
if [ "$BEHIND" -gt 0 ]; then
  printf "%sbehind%s   %s commit(s) — pull before pushing%s\n" "$RED" "$O" "$BEHIND" "$O"
fi
rule

# ── uncommitted ─────────────────────────────────────────────────────────────
head_ "Uncommitted"
if [ -n "$(git status --porcelain)" ]; then
  git -c color.status=$CLR status --short
  printf "\n%s%s%s\n" "$DIM" "$(git diff --shortstat)" "$O"
else
  printf "%sworking tree clean%s\n" "$GRN" "$O"
fi

# ── unpushed ────────────────────────────────────────────────────────────────
head_ "Unpushed commits ($AHEAD)"
if [ "$AHEAD" -gt 0 ]; then
  git log "$RANGE" --pretty=format:"  %C(yellow)%h%C(reset) %s  %C(dim)%ar, %an%C(reset)" --color=$CLR
  printf "\n"

  head_ "Files these commits touch"
  git diff --stat "$RANGE" | sed 's/^/  /'

  # A push publishes. Say so plainly, and name the things that decide whether
  # the deploy succeeds at all.
  head_ "Pushing would deploy nrdyn.com"
  printf "  build: %s\n" "$(grep -m1 'command *=' netlify.toml 2>/dev/null | sed 's/.*= *//' || echo '(netlify.toml not found)')"
  # The other sites deploy from their own Netlify projects, each reading
  # sites/<id>/netlify.toml, once those projects exist.
  for t in sites/*/netlify.toml; do
    [ -f "$t" ] && printf "  %sand, from %s: %s%s\n" "$DIM" "$t" "$(grep -m1 'command *=' "$t" | sed 's/.*= *//')" "$O"
  done
  printf "  %spush with:%s git push origin %s\n" "$DIM" "$O" "$BRANCH"
else
  printf "%snothing to push%s\n" "$GRN" "$O"
fi

# ── things worth knowing before publishing ──────────────────────────────────
head_ "Pre-push checks"
UNTRACKED=$(git ls-files --others --exclude-standard | wc -l | tr -d ' ')
[ "$UNTRACKED" -gt 0 ] && printf "  %s· %s untracked file(s) — not in any commit%s\n" "$YEL" "$UNTRACKED" "$O" || true
# Committing build output would fight the Netlify build rather than help it.
# Each site (sites/<id>) has its own out/ and .next/, and a generated public/.
# Deletions do not count: removing such a file from git is the cure, not the problem.
git diff --name-only --diff-filter=d "$RANGE" 2>/dev/null | grep -qE '^(sites/[^/]+/)?(out|\.next|public)/|^lib/page-dates\.json$' \
  && printf "  %s· build output is staged for push — out/, .next/ and the generated public/ should stay ignored%s\n" "$RED" "$O" || true
# Anything that looks like a credential.
if git diff "$RANGE" 2>/dev/null | grep -qiE '^\+.*(nfp_[A-Za-z0-9]{20,}|api[_-]?key *= *["'"'"'][^"'"'"']{16,})'; then
  printf "  %s· a line in this diff looks like a token or API key — check before pushing%s\n" "$RED" "$O"
fi
[ "$UNTRACKED" -eq 0 ] && printf "  %s· no untracked files%s\n" "$GRN" "$O" || true
# Single quotes, deliberately: in double quotes the backticks this line used to
# carry were command substitution, and the reminder to run the build ran it.
printf '  %s· run "npm run build" if you have not since the last change%s\n' "$DIM" "$O"
printf "\n"
