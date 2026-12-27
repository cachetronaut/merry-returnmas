#!/bin/sh
# Copies the committed desk to the Sprite and restarts its service. The address stays private.
# It only adds and overwrites files, never deletes any.
set -e
cd "$(dirname "$0")/.."
FLY="${FLY:-$HOME/.fly/bin/fly}"
git archive --format=tar HEAD | "$FLY" sprites exec -o personal -s hackmas --stdin -- tar xf - -C /home/sprite --one-top-level=desk
"$FLY" sprites services register -o personal hackmas http --port 8080 --cwd /home/sprite/desk -e HOST=0.0.0.0 -e PORT=8080 -e CONNECTORS=auto --description 'The returns desk' -- node server.mjs
# Registering alone keeps the old code running when nothing about the service changed.
"$FLY" sprites services restart -o personal hackmas http
