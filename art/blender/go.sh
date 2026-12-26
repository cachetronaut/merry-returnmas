#!/bin/sh
# From the Mac: push the clay scripts to the Sprite, render there, bring a contact sheet back.
#   blender/go.sh sheet.jpg --kind sweater      blender/go.sh sheet.jpg flo palm-snowy --again
set -e
here="$(cd "$(dirname "$0")" && pwd)"; FLY="${FLY:-$HOME/.fly/bin/fly}"; export FLY_NO_PROMPT=1
sheet="$1"; shift
COPYFILE_DISABLE=1 tar --no-xattrs -cf - -C "$here" clay.py parts.py render.py sheet.py $(cd "$here" && ls cast_*.py) | "$FLY" sprites exec -o personal -s hackmas --stdin -- tar xf - -C /home/sprite/clay
"$FLY" sprites exec -o personal -s hackmas --no-port-forward --no-stdin --dir /home/sprite/clay -- sh -c 'for i in 0 1 2; do .venv/bin/python render.py "$@" --share $i/3 2>&1 | grep -v -E "CUEW|Saved|^Fra:|Time:|^$|cycles  |render  " & done; wait
  keep=""; for a in "$@"; do case "$a" in --again|--samples|--poses) ;; [0-9]*) ;; *) keep="$keep $a";; esac; done; .venv/bin/python sheet.py /tmp/sheet.jpg $keep' go "$@"
"$FLY" sprites exec -o personal -s hackmas --no-port-forward --no-stdin -- cat /tmp/sheet.jpg > "$sheet"
