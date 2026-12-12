#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
case "${1:-}" in
  preview|sizes|control|dive) node "qa/$1.cjs" ;;
  *) echo "Usage: sh qa/check.sh preview|sizes|control|dive" >&2; exit 2 ;;
esac
