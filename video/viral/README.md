# DECISIA: the invoice that tried to sneak through

A second, vertical social cut. The original 60-second landscape video at `../brag.mp4` is unchanged.

- `decisia-social.mp4` — 60-second 1080×1920 render.
- `poster.jpg` — still poster frame.
- `RESEARCH.md` — sources, concept and beat map.
- `composition/` — editable, offline HyperFrames project and its assets.
- `CREDITS.md` — asset attribution.

The film is designed for social feeds, not a promise of reach or virality. Invoice values and outcomes are illustrative sample data from the site's demo.

With Node.js 22.19+, FFmpeg, FFprobe, and Chrome Headless Shell:

```sh
npx hyperframes@0.10.0 check video/viral/composition
npx hyperframes@0.10.0 render video/viral/composition --fps 30 --quality delivery -o video/viral/decisia-social.mp4
```

The optional score source requires Python, NumPy, and FFmpeg; the pre-rendered score is included so these are not needed to render the composition.
