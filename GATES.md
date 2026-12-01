<!-- Verify before submit; the owner gives the final approval. -->
<!-- Program gates, evidence and the owner-approval reminder in one checklist. -->
# DUSKBORNE — bounty gates and checks

## Runtime and hand-in

| Gate | Requirement | Status |
| --- | --- | --- |
| Node.js | 22.18+; `node main.ts` at repo root, no flags or install | pass |
| Dependencies | Node standard library only; no network calls at runtime | pass |
| Determinism | Two runs of `main.ts` write byte-identical `dossier.json` | pass |
| Kit file | `vendor/makefun-game.ts` byte-identical to the kit copy; never modified | pass |
| Dossier | `dossier.json` written byte-for-byte by `buildDossier(out, caps)`; at most 1.5 MiB | pass |

## Static game files

| Gate | Requirement | Status |
| --- | --- | --- |
| Location | plain files under `game/`, loaded offline by `game/index.html` | pass |
| Count | at most 993 files and directories combined inside `game/` | pass |
| Size | at most 48 MiB total under `game/` | pass |
| Paths | every `game/` path at most 1000 UTF-8 bytes | pass |
| Page | `game/index.html` a regular file, at most 1 MiB | pass |

## Screenshots

| Gate | Requirement | Status |
| --- | --- | --- |
| Count | 3–4 PNG or JPEG renders | pass (4) |
| Bytes | each image at most 256 KiB | pass |
| Integrity | whole PNG/JPEG, not truncated | pass |
| Dimensions | long side at most 1280, short side at least 480 | pass (1280x720) |
| Cover | first file by name is the cover | pass (`1-cover.png`) |
| Names | letters, digits, `.`, `_`, `-` only | pass |

## Judge criterion in the first screenshot

- [x] A small character on a charted world.
- [x] Clearly different day/night state: sun/moon arc plus a clock.
- [x] HEALTH and HUNGER readouts.
- [x] Small four-slot inventory.
- [x] At least one gathered resource (timber/ore/berries).
- [x] A built object (campfire).
- [x] A threat silhouette approaching from the edge.

## Repository and program rules

- [ ] Public GitHub repository created **after** 2026-11-30T22:00Z.
- [ ] `LICENSE` is MIT and names the current year and owner.
- [ ] `owner.json` matches the account and is consistent with the entry.
- [ ] Badges and repository About text follow the program instructions.
- [ ] Submission quota checked at `/api/competitions/best-survival-game-20261130-2200/quota` right before submitting: 6 per day, 20 total.
- [ ] `Force_Last` ordering is respected.

## Verification commands

```sh
node --check game/src/config.js
node --check game/src/random.js
node --check game/src/world.js
node --check game/src/player.js
node --check game/src/creatures.js
node --check game/src/crafting.js
node --check game/src/input.js
node --check game/src/render.js
node --check game/src/hud.js
node --check game/src/shots.js
node --check game/src/main.js
node --check main.ts
MAKEFUN_OUTPUT_DIR=out node main.ts
makefun check --kit <kit> --repo .
```

Screenshot sizes and console/FPS are verified with CDP at 1280x720; the contact sheet is 1024x384.

## Final rule

Check that `makefun check` exits 0 before submit. Get the owner's approval before submitting. This agent never commits and never submits.
