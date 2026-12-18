# keegabit.dev

Keegan’s portfolio, built with React, TypeScript, Vite and Motion.

## Development

Use Node 22 and pnpm 10.27.0.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Run `pnpm lint` and `pnpm build` before publishing. Use `pnpm preview` to check the production build. The GitHub Pages workflow publishes `dist/` on pushes to `main`.

## Projects

Edit `src/projects.ts` for project copy, filters and galleries. Ping Pan and Space Colony are featured separately from the filterable collection. Existing `#/projects/<slug>` links work alongside the standalone `/ping-pan/` page.

The first image of each featured project opens its slideshow. The two slideshows have independent timers and pause buttons. They start paused with reduced motion. The Space Colony gallery uses 1600px previews. Opening an image loads its 5120px version. The trailer loads only when a visitor asks to watch it. Media lives under `public/projects/`.

## Homepage models

`public/projects/playground.glb` contains the low-poly devices and their shared texture atlas. The CRT uses the TV mesh from the Unity motel game. Each device part has a `spread` vector stored in its glTF extras for the exploded view. Keep these custom properties when exporting from Blender.

`public/projects/keepsakes.glb` contains one miniature per project, named with its project slug, plus the red cup. `src/orbitScene.ts` shuffles these props in the page margins on load and keeps the cup near Ping Pan. Both GLBs embed the worn material textures. Update the matching WebP renders under `public/projects/` and `public/projects/models/` when the artwork changes. These also serve visitors who prefer reduced motion or have WebGL disabled.

The controller and TV use one mesh per removable component. Keep their origins aligned when exporting. `src/looseParts.ts` picks the nearest visible triangle, moves the mesh onto its own pivot during a drag and leaves the other parts attached. Drag a loose part back onto the device to reconnect it or choose **Reset parts** to restore everything. Disassembly lasts until the homepage unmounts.

The controller was modeled using [Evan-Amos’s public-domain DualShock 2 photograph](https://commons.wikimedia.org/wiki/File:PlayStation2-DualShock2.png) as a visual reference.

## Ping Pan

Share [keegabit.dev/ping-pan/](https://keegabit.dev/ping-pan/). Its social preview and fallback Steam link are in `ping-pan/index.html`. The homepage has its own social preview in `index.html`.

The portfolio Steam links use the campaign `ping_pan` and source `keegabit.dev`. In [Steamworks UTM Analytics](https://partner.steamgames.com/doc/marketing/utm_analytics), compare `utm_content` values `homepage`, `project`, `gallery`, and `noscript` to see which placements visitors used.

Use [keegabit.dev/play/?utm_source=instagram](https://keegabit.dev/play/?utm_source=instagram) in the Instagram bio. Swap instagram for another channel (for example, tiktok). The old /ig/ URL redirects here. The two links live in play/index.html. Steam receives utm_source directly with utm_medium=social, utm_campaign=ping_pan and utm_content=social_bio. You can override medium, campaign and content or supply utm_term. Use short alphanumeric tags with underscores or hyphens. Without a valid source or JavaScript, the default is keegabit.dev / referral. Discord uses one shared invite and does not report channel attribution here.
