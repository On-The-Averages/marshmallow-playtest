# Marshmallow Playtest

Browser playtest builds of **Marshmallow Escape**, an On The Averages game.

This repository only holds deployments. The compiled Web builds are published here automatically from the private source repository, `On-The-Averages/marshmallow-escape`, on every build of its `main` branch. Don't edit `site/` by hand: the next build replaces it.

## Play

| Experience | Link | For |
|---|---|---|
| **Public Beta** | https://ontheaverages.com/marshmallow-playtest/ | anyone: the game, a playtester menu and the Beta Tester badge |
| **Beta tester notebook** | https://ontheaverages.com/marshmallow-playtest/notebook/ | beta testers: what changed in every update, and the real plants and rocks behind the campsite |
| **Family Playtest** | https://on-the-averages.github.io/marshmallow-playtest/family/ | the development team: the full workshop (Debug console, Lab, course select) |

Both are built from the same commit. The build number is in the Public Beta's **Debug** menu, and bottom-left in the Family build.

**How to play:**
- Rotate a phone or tablet to **landscape**.
- Marshmallow runs on his own.
- **Drag left or right** anywhere to steer.
- Tap **JUMP!** to hop.

On a computer: A/D or the arrow keys steer, Space jumps, R restarts.

## Found something weird?

In the Public Beta, open **Debug → Report a Bug**. It opens a prefilled report here in **Issues**, with game details added for you; tell us what happened and submit it. Nothing is sent until you do. **Copy report** works too, if you'd rather send it another way.

## Beta tester notebook

Every public release adds its news to the notebook, small visual fixes included. Update it in the source repository (`docs/beta/`, with the steps in its README) in the same change as the game's "What's new" card. The build publishes it here, so don't edit `site/notebook/` by hand.

## Layout

- `site/`: the Public Beta, served at the site root.
- `site/notebook/`: the beta tester notebook.
- `site/family/`: the Family Playtest.
- `.github/workflows/pages.yml`: deploys `site/` to GitHub Pages on every push.

The Family path is unlisted but **not private**: anyone with the link can open it. Nothing secret is published in either build.
