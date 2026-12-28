# What's connected

Checked Dec 27, 2026. Each service goes live by itself, within a minute of being connected on Fly. Until then a stand-in fills in, and the bottom of the page says which are real. A copy running anywhere but the Sprite uses stand-ins for everything.

| Service | Now | What would change it |
|---|---|---|
| Model (OpenRouter) | **Live, at $0.** Connected through Fly, limited to one kind of call. A free model writes for the invented samples only. | Prepaid credit on Fly, or an OpenRouter key, would let a paid model read visitors' photos. Set `VISITOR_MODEL` then. |
| Box | **Live since Dec 27.** Limited to making a folder and adding files. | Nothing needed. To stop it, disconnect it on Fly, or remove Fly's access in Box. |
| Pinecone | Not connected | A free account and one key. |
| Deepgram | Not connected | A free account and one key. |

Both live connectors only answer Sprites whose names start with `hackmas`.

## Connecting your own

`scripts/connect.mjs` goes through the `fly` tool, so sign in to that first. The organization (`personal`) and the Sprite name (`hackmas`) are written into the scripts. Change them to yours.

- `node scripts/connect.mjs list` shows what's connected and what each one may do.
- `node scripts/connect.mjs key deepgram` (or `pinecone`, or `openrouter`) asks for the key without showing it and hands it to Fly. `list` and `limit` have been run for real. `key` hasn't.
- `node scripts/connect.mjs box-link` makes a Box approval link. Keep it private, because whoever approves it connects their own Box. Then run `limit`, which tells Fly to refuse everything Flo doesn't need.

Never put a key in a file here.

## Good to know
- **Box asks for the whole account.** Read and write everywhere is the least that allows an upload, so use a new, empty account if you can. Flo makes one folder and adds files to it. If the name is taken, she leaves that folder alone and makes another. Fly's gateway refuses every other call, including reading and listing. Fly's Box connector can't delete, so filed receipts stay until you remove them.
- **Pinecone** makes one small index, `returnmas-gifts`. The free plan covers it.
- **Deepgram** starts new accounts with $200 of credit, no card. Flo's voice costs about 3 cents per 1,000 characters, capped at $1 a day. Fly's check when you save the key uses a few seconds of it.
- **An OpenRouter key** can carry its own spending limit. Set one when you make it.
