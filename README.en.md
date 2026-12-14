# Shashki

[Қазақша](README.md) · [Русский](README.ru.md) · English

A 3D traffic-weaving arcade game that runs in the browser. Slip between cars without touching them: the closer the pass, the more points you get. Plays on laptops and phones with nothing to install.

**Play:** https://ongarbayevvd-source.github.io/shashki/

![Cockpit view](docs/cockpit.jpg)

## What's in it

- **Four cars:** Zhorga (business saloon), Keruen (estate), Kyran (track sports car), Nar (boxy off-roader). Looks, interior and engine note differ; handling is the same. No logos.
- **Eight maps**, including a Big City with buildings, streets, parks and bridges, and a Sea Coast. Summer, autumn, winter, day, dusk, night, rain and snow. Every minute the map changes at random inside a tunnel; you can turn that off in settings.
- **Four cameras:** cockpit, hood, chase, top. Hood and chase views have a rear mirror at the top of the screen.
- **Live traffic** that signals, overtakes and gives way when you honk, with a few reckless drivers. It never closes the whole road for long.
- **A friend** who races beside you, added or removed at any time.
- **Combo:** three passes within 1 metre of a car raise the multiplier one step, up to ×10.
- **Tasks, ranks and police** (police can be turned off), ten goals, finish-line and endless modes.
- **Immortal mode:** the car takes the hit, the run goes on.
- **Real engine sound**, one recording per car: BMW M5 F90, Audi RS6, Porsche 911 GT3 RS, Mercedes-Benz G63. Exhaust flames change with speed.
- Kazakh, Russian and English.

## How to run it

**Computer.** Download [`Shashki.html`](Shashki.html) (use "Download raw file" on its page) and double-click it. It opens in Chrome, Edge, Firefox or Safari and works offline.

**Phone.** Open the game's site (the address is in the repository's About box) and add it to the home screen. Android: Chrome menu → Add to Home screen. iPhone: Safari → Share → Add to Home Screen. After that it works offline.

## Controls

| Action | Keyboard | Gamepad | Phone |
|---|---|---|---|
| Steer | ← → or A D | left stick | on-screen wheel, buttons or tilt |
| Gas / brake | ↑ ↓ or W S | RT / LT | pedals on the right |
| Turbo | Shift | A | lightning button |
| Horn | H (hold) | X | horn button |
| Gears | E / Q | RB / LB | + and − |
| Handbrake | Space | B | |
| Camera | C | Y | camera button |
| Friend | F | | car button |
| Headlights | L | | in settings |
| Pause / restart | Esc / R | Start | pause button |

**Tilt:** Settings → Phone steering → Tilt. Hold the phone with both hands and turn it like a wheel. If an iPhone asks for permission, allow it.

Auto gas is on by default on phones. Turn it off in settings to get a gas pedal.

## Build

Needs Node.js 20 or newer: `npm install`, then `npm run build`. This writes `Shashki.html` and `site/`. Pushing to `main` deploys `site/` to GitHub Pages once Settings → Pages → Source is set to "GitHub Actions".

Third-party material and credits: [`THIRD_PARTY.md`](THIRD_PARTY.md).
