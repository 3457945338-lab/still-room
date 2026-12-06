# Still Room · Namcha Barwa

![Still Room · Namcha Barwa](public/icons/og-cover.jpg)

> **Take five quiet minutes before Namcha Barwa — whenever you don't feel like replying to messages.**
>
> **Live**: [https://stillbarwa.com](https://stillbarwa.com) · [English](README.md) · [简体中文](README.zh-CN.md)

Still Room is a free, open-source 3D browser sanctuary set on an alpine meadow facing Mount Namcha Barwa (Nyingchi, Tibet). No account, no download, no chat history stored — just live Himalayan sky and weather, starry nights with occasional meteors, four camp seats, quiet co-presence with strangers, acoustic classical piano/cello, and gentle alpine valley wind.

## Highlights

- **Real Elevation & Live Tibetan Sky**: Built from real AWS Terrarium DEM elevation tiles (`docs/build_real_terrain.py`), driven by real solar/lunar positions (SunCalc) and live Nyingchi weather (Open-Meteo). Nights feature three-layer twinkling stars, an arching Milky Way, occasional meteors, and warm camp lanterns.
- **Zero-Friction Arrival & Bilingual UI**: Auto-detects Chinese / English (plus `?lang=en` / `?lang=zh` and a top `EN / 中文` switch), one-click **Step Straight In**, one-click **Leave** to switch avatars without reloading, QR code sharing, mobile save-to-Photos preview cards, and Add-to-Home-Screen PWA icons.
- **Living Camp Meadow**: Tensile canopy, walnut tea table, two reclining camp chairs, a weathered cedar bench, Tibetan prayer flags, wildflowers, and two animated 3D Tibetan yaks. Walk with `WASD` or tap/click the meadow (mobile-friendly), and press `E` or click any chair/bench to sit down.
- **Quiet Co-Presence & Ephemeral Chat**: Six realistic 3D figures with calibrated natural posture and smooth gait, anti-overlap spawn grid, real-time position & seat sync over WebSockets, ephemeral public `@mention` chat + 8 gentle preset phrases + server-side anti-spam guardrails (zero database, zero persistence).
- **Legal Acoustic Classics + Alpine Wind + Local Player**: Six loudness-normalized Public Domain / CC0 classical recordings (Debussy, Satie, Bach, Chopin, Beethoven), a seamless zero-hiss alpine valley wind ambience toggle with independent volume control, external playlist links, and drag-and-drop local playback (MP3 / FLAC / WAV played strictly in your browser, never uploaded).

## Quick Start

Requires **Node.js 20+**.

```bash
npm install
npm start
```

Open `http://localhost:4178/` (English: `http://localhost:4178/?lang=en`).

### Useful URL Parameters

- Live local sky & weather: `http://localhost:4178/`
- Golden hour (Alpenglow): `http://localhost:4178/?demo=golden`
- Clear starry night + Milky Way + meteors: `http://localhost:4178/?demo=clear-night`
- Rainy alpine day: `http://localhost:4178/?demo=rain-day`
- Private/custom room: `http://localhost:4178/?room=friends`
- Force language: `http://localhost:4178/?lang=en` or `?lang=zh`
- Health endpoint: `http://localhost:4178/healthz`

## Environment Variables

See [`deploy/.env.example`](deploy/.env.example):

| Variable | Default | Purpose |
| :--- | :--- | :--- |
| `PORT` | `4178` | HTTP & WebSocket listen port |
| `MAX_ROOM_CLIENTS` | `40` | Max concurrent visitors per room |
| `MAX_TOTAL_CLIENTS` | `400` | Global concurrent connection cap |
| `PUBLIC_CHAT_MODE` | `free` | `free` (open chat + presets + anti-spam) or `presets` (preset phrases only in public rooms) |
| `ASSET_BASE_URL` | *(empty)* | Optional CDN base URL (e.g. `https://cdn.example.com`) for models, terrain, audio, and portraits |

## Production Deployment

Ready-to-use production templates are included in [`deploy/`](deploy/):

- `deploy/nginx-stillroom.conf` — HTTPS, HTTP/2, Gzip compression, WSS `/chat` proxy, and tiered asset caching
- `deploy/ecosystem.config.cjs` — PM2 process daemon with memory cap & auto-restart
- `deploy/deploy.sh` — One-shot Ubuntu deploy & `/healthz` check

## License & Audio Credits

- Source code, UI, scene assets, and synthesized alpine wind (`public/audio/ambience/alpine-wind-v2.mp3`) are open-sourced under the [MIT License](LICENSE).
- The 6 bundled acoustic classical recordings in `public/audio/` are verified **Public Domain / CC0 1.0** recordings from Wikimedia Commons — full performer credits and source references are documented in [`public/audio/LICENSE.txt`](public/audio/LICENSE.txt). Self-hosters can also drop any licensed MP3/WAV/FLAC tracks into `public/audio/`.
