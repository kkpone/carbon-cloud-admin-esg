#!/usr/bin/env bash
# Project-local replacement for the build portion of the shared web.sh.
# The archive name, upload destination and Ansible invocation remain compatible.
set -euo pipefail

if [[ $# -ne 6 ]]; then
  echo 'Usage: bash scripts/ci-deploy.sh tag project deploy_hosts domain environment build_script' >&2
  exit 2
fi
release_tag=$1
project=$2
deploy_hosts=$3
domain=$4
environment=$5
build_script=$6
for value in "$project" "$deploy_hosts" "$domain"; do
  [[ "$value" =~ ^[a-zA-Z0-9][a-zA-Z0-9._-]*$ ]] || { echo 'Invalid deployment identifier' >&2; exit 2; }
done
case "$build_script" in
  test) mode=test ;;
  dev|test:dev) mode=dev ;;
  build:pre) mode=pre ;;
  build) mode=production ;;
  *) echo "Unsupported build script: $build_script" >&2; exit 2 ;;
esac
case "$environment" in
  test|dev) release_tag=$domain ;;
  pre|prod) [[ "$release_tag" =~ ^[a-zA-Z0-9][a-zA-Z0-9._-]*$ ]] || { echo 'Invalid release tag' >&2; exit 2; } ;;
  *) echo "Unsupported deployment environment: $environment" >&2; exit 2 ;;
esac

metrics_dir=${BUILD_METRICS_DIR:-.build-metrics}
mkdir -p "$metrics_dir"
printf 'stage\tseconds\texit_code\n' > "$metrics_dir/stages.tsv"
stage() {
  local name=$1 started=$SECONDS status=0
  shift
  echo "[stage:$name] started"
  "$@" || status=$?
  printf '%s\t%s\t%s\n' "$name" "$((SECONDS - started))" "$status" >> "$metrics_dir/stages.tsv"
  echo "[stage:$name] seconds=$((SECONDS - started)) exit=$status"
  return "$status"
}

node_version=$(node --version)
pnpm_version=$(pnpm --version)
echo "[toolchain] node=$node_version pnpm=$pnpm_version platform=$(uname -sm)"
git rev-parse HEAD
git submodule status --recursive

# Keep content-addressed packages outside Jenkins' disposable workspace.
# Callers can point to an existing persistent store to avoid a first-run download.
cache_root=${CI_CACHE_DIR:-${HOME:?}/.cache/carbon-stop-admin}
store_dir=${PNPM_STORE_DIR:-$cache_root/$(uname -s)-$(uname -m)/node-${node_version%%.*}-pnpm-${pnpm_version%%.*}/store}
mkdir -p "$store_dir"
export HUSKY=0
export CI_PNPM_VERSION="$pnpm_version"
export BUILD_METRICS_DIR="$metrics_dir"
stage install node scripts/install-ci.cjs "$store_dir"
stage build node --max-old-space-size=8192 scripts/build-metrics.cjs "$mode"

# Supports CI performance runs without uploading or deploying artifacts.
if [[ ${CI_BUILD_ONLY:-0} == 1 ]]; then
  echo '[deploy] skipped (CI_BUILD_ONLY=1)'
  exit 0
fi

[[ -s build/index.html ]] || { echo 'Missing build/index.html' >&2; exit 1; }
stage archive tar -czf "$project.tar.gz" -C build .
echo "[artifact] archive_bytes=$(wc -c < "$project.tar.gz")"
stage upload scp "$project.tar.gz" "root@192.168.1.201:/data/history/$project.$release_tag.tar.gz"
stage deploy ssh root@192.168.1.201 "/etc/ansible/playbooks/web.yml --extra-vars 'project_name=$project deploy_host=$deploy_hosts tag=$release_tag env=$environment domain_name=$domain'"
