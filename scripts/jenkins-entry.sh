#!/usr/bin/env bash
# Paste this file into boss_fe_test's Execute shell step.
set -euo pipefail
environment=${JOB_NAME##*_}
project=${JOB_NAME%%_*}
echo "[toolchain] node=$(node --version) pnpm=$(pnpm --version)"
echo "[toolchain] pnpm_store=$(pnpm store path)"
if [[ -f scripts/ci-deploy.sh ]]; then
  exec bash scripts/ci-deploy.sh "$tag" "$project" "$deploy_hosts" "$domain_name" "$environment" "$build_args"
fi
# Older branches can still deploy before the project-local scripts are merged.
echo '[build] legacy branch: using shared deployment script'
exec sh /data/jenkins-scripts/web.sh "$tag" "$project" "$deploy_hosts" "$domain_name" "$environment" "$build_args"
