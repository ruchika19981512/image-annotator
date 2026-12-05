# Image Annotator

Take a photo with your device camera, check if it's good enough, and mark areas on it with labelled boxes. Built with React and TypeScript for the Software Engineer 2 (Frontend) take-home assignment.

**Live demo:** https://image-annotator-one.vercel.app
Works best on a phone (back camera and flash). On a laptop it uses the webcam, and you can also upload a photo.

## What it does

1. **Camera** – live preview with the back camera by default, switch between cameras, flash toggle on phones that support it.
2. **Capture and review** – takes the highest resolution the device allows, shows the real size, retake or use the photo.
3. **Quality check** – resolution, brightness and file size, with a Good / Fair / Poor verdict and advice on how to fix it.
4. **Annotate** – draw, select, move, resize, label and delete boxes. Boxes stay on the same spot of the photo at any screen size.
5. **Export** – downloads the photo and a JSON file with every box (as fractions and as pixels on the original photo).

If there's no camera, or access is blocked, you can upload a photo instead and use the same review and annotate steps.

## Running it locally

Needs Node 20 or newer.

```bash
npm install
npm run dev        # http://localhost:5173
npm run test:run   # unit tests
npm run lint
npm run build
```

The camera only works on `https` or `localhost`. To test on a phone, use the deployed link (or any HTTPS tunnel), not your laptop's IP over plain http.

## Tech stack

| Tool | Why |
| --- | --- |
| React + TypeScript | Required stack; types catch wrong shapes (e.g. pixels vs fractions) early |
| Vite | Fast dev server and build, standard for new React apps |
| react-konva | Drag, resize handles and touch support for the boxes, instead of building them by hand |
| Tailwind CSS v4 | Quick responsive layout with breakpoints in the markup |
| Vitest + jsdom | Fast unit tests that reuse the Vite config |
| Vercel | Free HTTPS hosting, needed for camera access on phones |

No global state library – each screen's state is small. Annotations use `useReducer`.

## Project structure

```
src/
  app/CaptureFlow.tsx        decides which screen to show (camera → review → annotate)
  types/                     shared types: camera, photo, quality, annotation
  features/
    camera/                  useCamera, useTorch, capture, error mapping, camera + review screens
    quality/                 brightness measurement, rating rules, quality panel
    annotation/              coordinate maths, reducer, Konva stage, list, annotate screen, export
```

Each feature keeps React hooks in `hooks/`, plain logic in `lib/` (easy to test) and UI in `components/`.

## Key decisions

- **Boxes are stored as fractions (0–1) of the photo, not screen pixels.** Screen positions are worked out on every render from where the photo actually sits, including the empty bars from contain-fit. This is what keeps them aligned when the window is resized or the phone is rotated.
- **`takePhoto()` first, canvas frame as fallback.** On the S24 this gives a 12.5 MP photo instead of the video frame size.
- **State follows the device, not the click.** The flash button only shows "on" after the camera confirms it, and mirroring uses the camera's reported facing mode instead of the one I asked for.
- **Camera starts on a button press**, after a short explanation, so the permission prompt isn't a surprise.
- **Nothing leaves the device.** There's no backend; export is a download. The brief didn't say where data should go, so I kept it client-side and made the export format easy to send to an API later.

More detail in [docs/technical-notes.md](docs/technical-notes.md).

## Testing

Unit tests cover the logic that's easy to get wrong:

- camera error mapping and support checks
- brightness measurement and quality rating (including boundary values)
- fraction ↔ screen conversion, including the letterbox offset and clamping
- the annotation reducer (add, move, resize, rename, delete, selection rules, immutability)
- the export format

Camera hardware and touch can't be unit tested, so I tested those by hand:

| Device | Browser | Checked |
| --- | --- | --- |
| Windows laptop | Chrome | Webcam, permission blocked, upload, annotate, export, narrow/wide resize |
| Samsung Galaxy S24 | Chrome | Back/front camera, flash, 12.5 MP capture, touch drawing and handles, export |

## Known limitations

- **Blur detection was tried and removed.** A Laplacian-variance score depended on scene content (a busy bedsheet scored 3432, while a motion-blurred photo scored higher than a sharp one). A re-blur ratio was fooled by phone sensor noise and sharpening (a heavily smeared photo scored 87%, a sharp one 82%). I'd rather not show a verdict that can't be trusted, so the panel only shows resolution, brightness and file size.
- **Flash** works where the browser exposes it (Chrome on Android). Laptops and most front cameras don't have one, so the button is hidden there.
- **Full-resolution capture** depends on `ImageCapture`, which isn't in every browser. Others fall back to the video frame, which is usually lower resolution. The review screen shows which method was used.
- **Mirroring:** if a camera doesn't report which way it faces, I assume it faces the user (true for laptop webcams). Only the preview is mirrored, never the saved photo.
- **Not tested on an iPhone** yet.
- Annotations are lost on refresh unless exported. Boxes are rectangles only (no rotation), as the brief asked.

## What I'd do next

- Save annotations in the browser so a refresh doesn't lose work
- Undo / redo (easy to add since all changes go through one reducer)
- React to the camera stopping on its own (unplugged, permission revoked mid-use)
- A better blur detector, e.g. multi-scale or a small ML model
- Tests for the hooks with a mocked `getUserMedia`, and an end-to-end test with Playwright's fake camera