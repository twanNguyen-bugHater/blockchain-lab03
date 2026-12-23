#!/usr/bin/env bash
# Deploy and verify the challenges on Sepolia, then point each frontend at Sepolia.
# Usage: [FRONTEND_ADDRESS=0x...] ./deploy-sepolia.sh [challenge numbers, default: 0 1 2 3 4 5]
# Needs a funded deployer (run `yarn generate` in any challenge folder) and
# ETHERSCAN_API_KEY, from the environment or a git-ignored .env file next to this script.
set -euo pipefail
cd "$(dirname "$0")"

if [[ -n "${FRONTEND_ADDRESS:-}" && ! "$FRONTEND_ADDRESS" =~ ^0x[0-9a-fA-F]{40}$ ]]; then
  echo "FRONTEND_ADDRESS is not a valid address: $FRONTEND_ADDRESS" >&2
  exit 1
fi
if [[ -z "${ETHERSCAN_API_KEY:-}" && -f .env ]]; then
  ETHERSCAN_API_KEY=$(sed -nE 's/^ETHERSCAN_API_KEY=["'"'"']?([A-Za-z0-9]+).*/\1/p' .env | tail -1)
fi
[[ -n "${ETHERSCAN_API_KEY:-}" ]] || { echo "Set ETHERSCAN_API_KEY in $PWD/.env (the template's shared key no longer works)" >&2; exit 1; }
export ETHERSCAN_API_KEY
export YARN_NM_MODE="${YARN_NM_MODE:-hardlinks-global}" # share packages between the six projects to save disk
export INIT_LIQUIDITY="${INIT_LIQUIDITY:-0.01}" DICE_FUNDING="${DICE_FUNDING:-0.01}"

[[ $# -gt 0 ]] || set -- 0 1 2 3 4 5
for n in "$@"; do
  dirs=(challenge-"$n"-*/)
  dir="${dirs[0]}"
  [[ -d "$dir" ]] || { echo "No such challenge: $n" >&2; exit 1; }
  echo "=== $dir"
  (
    cd "$dir"
    [[ -d node_modules ]] || yarn install
    yarn deploy --network sepolia
    [[ -d packages/hardhat/deployments/sepolia ]] || { echo "Nothing was deployed for $dir" >&2; exit 1; }
    # rocketh-verify exits 0 even when it fails, and Etherscan needs a moment to index new contracts
    for try in 1 2 3; do
      sleep "${VERIFY_WAIT:-20}"
      if out=$(yarn verify --network sepolia 2>&1) && ! grep -qiE 'fail|error|NOTOK' <<<"$out"; then
        echo "$out"; echo "VERIFIED: $dir"; break
      fi
      echo "$out"; echo "NOT VERIFIED (try $try of 3): $dir"
    done
    perl -pi -e 's/chains\.hardhat\b/chains.sepolia/ if /^\s*chains\.hardhat/' packages/nextjs/scaffold.config.ts
  )
done

echo; echo "Contract addresses (Sepolia):"
for f in challenge-*/packages/hardhat/deployments/sepolia/*.json; do
  addr=$(node -p "JSON.parse(require('fs').readFileSync(process.argv[1])).address || ''" "$f")
  [[ -z "$addr" ]] || echo "$(basename "$f" .json): https://sepolia.etherscan.io/address/$addr"
done
