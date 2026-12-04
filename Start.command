#!/bin/bash
set -u
base_dir="$(cd -- "$(dirname -- "$0")" && pwd)" || exit 1
launcher="$base_dir/Preregistration App/Start.command"
if [[ ! -f "$launcher" ]]; then
    echo '[ERROR] The Preregistration App folder must stay next to this launcher.' >&2
    exit 1
fi
exec "$launcher" "$@"
