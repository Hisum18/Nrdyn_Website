#!/bin/sh
# TEMPORARY, deploy previews only, removed before this pull request is merged.
# Records the build machine's versions in the preview, so Node can be pinned to
# the version this Netlify project already uses, and so the page-date and
# skipped-build logic of the next pull request can be checked against
# Netlify's real clone. Prints build metadata only, never secrets.
{
  echo "node $(node -v)"
  echo "npm $(npm -v)"
  echo "$(python3 --version 2>&1)"
  echo "$(git --version)"
  echo "NODE_VERSION=${NODE_VERSION:-unset}"
  echo "NETLIFY_NEXT_PLUGIN_SKIP=${NETLIFY_NEXT_PLUGIN_SKIP:-unset}"
  echo "shallow=$(git rev-parse --is-shallow-repository)"
  echo "commits=$(git rev-list --count HEAD)"
  echo "contact page date=$(git log -1 --follow --diff-filter=AM --format=%cs -- app/contact/page.tsx)"
  echo "CONTEXT=$CONTEXT SITE_NAME=$SITE_NAME URL=$URL"
  echo "DEPLOY_PRIME_URL=$DEPLOY_PRIME_URL"
  echo "BRANCH=$BRANCH HEAD=$HEAD PULL_REQUEST=$PULL_REQUEST REVIEW_ID=$REVIEW_ID"
  echo "COMMIT_REF=$COMMIT_REF"
  echo "CACHED_COMMIT_REF=$CACHED_COMMIT_REF"
  grep PRETTY_NAME /etc/os-release 2>/dev/null || echo "no /etc/os-release"
} > out/__build-info.txt
# Never fail the build over a diagnostic.
exit 0
