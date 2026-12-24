# Desktop Portfolio

A static portfolio with draggable windows and icons, project folders, a command terminal, a resume viewer, and customizable wallpapers. The demo belongs to Alex Vale, a fictional frontend developer. Desert Radio is the default palette.

![Desktop preview in Desert Radio with the sample bio and project folders](docs/desktop.jpg)

## Run locally

Use Node.js 22 or newer. There are no npm dependencies or required environment variables.

```sh
npm run dev
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173). Click an icon to open it, drag a title bar to move a window, or press Alt+T and type `help` in the terminal. The title at the top left resets the desktop.

## Customize

| File | What to edit |
| --- | --- |
| `site/content.js` | Name, bio, clock label and IANA time zone, projects, links, and the resume preview. Keep project IDs unique for deep links. |
| `site/index.html` and `site/favicon.svg` | Page title, share metadata, and site icon. |
| `site/Resume.pdf` | Replace the downloadable resume and update the matching preview in `content.js`. Review any replacement PDF’s visible content and metadata before publishing. |
| `site/theme.js`, `site/style.css`, and `site/wallpaper.js` | Palettes, interface styling, and wallpaper drawings. |
| `site/illustrations.js` | Project drawings, selected by the project’s `illustration` field. |

## Optional music

The player starts paused. With an empty playlist, it displays **No tracks yet**. You can hide it in Appearance.

Create `site/music/songs/` and add audio you have permission to use. Name each MP3 like `Sample_Artist-Sample_Track.mp3`. The first hyphen separates artist and title, and underscores become spaces. For an optional cover, add a matching basename with a PNG, JPG, JPEG, or WebP extension. Reload the local preview to discover changes.

Git ignores the media directory. To include your tracks and covers in a static build, run `npm run build -- --include-media` with files you have permission to publish. A regular build produces an empty playlist.

## Build and deploy

```sh
npm test
npm run build
```

Upload the contents of `dist/` to a static host. For a host that builds from Git, set the build command to `npm run build` and the publish directory to `dist`. The generated directory is ignored by Git and rebuilt on each run. Relative paths support publishing at a domain root or under a project subdirectory. The local preview server is only needed for development.

## Attribution and licensing

Adapted from the original desktop portfolio by this repository’s author. The wallpapers use Canvas, the interface artwork uses SVG, and the site uses system fonts. The sample PDF uses Libertinus Serif.

A project license has yet to be chosen.
