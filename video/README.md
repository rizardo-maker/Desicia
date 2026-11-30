# DECISIA launch video

- `brag.mp4`: finished 60-second 1080p film.
- `brag.jpg`: poster image.
- `brag-plan.md` and `storyboard.md`: research and timing.
- `composition/`: editable HyperFrames project, including captured website demo states, fonts, music and sound effects.
- `CREDITS.md`: media attribution and licensing.

The demo visuals show illustrative sample records, not real customer outcomes. No public domain is assumed. Contact addresses ending in `.example` in the website remain placeholders and must be configured before launch.

To render on a machine with Node.js 22.19+, FFmpeg, FFprobe and Chrome Headless Shell installed:

```sh
npx hyperframes@0.10.0 check video/composition
npx hyperframes@0.10.0 render video/composition --fps 30 --quality delivery -o video/brag.mp4
```

The video assets are excluded from the website deployment via `.vercelignore` but remain in the repository.
