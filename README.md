# Mobile Phone Detector

A minimal, client-side web application that detects mobile phones in uploaded images using TensorFlow.js and the pretrained COCO-SSD (`lite_mobilenet_v2`) model.

## Technology Stack

- HTML5
- Plain CSS
- Vanilla JavaScript
- TensorFlow.js (`@tensorflow/tfjs@4.22.0`)
- COCO-SSD (`@tensorflow-models/coco-ssd@2.2.3`, `lite_mobilenet_v2` base)
- HTML5 Canvas

## Running the Application

Because the application loads TensorFlow.js and the COCO-SSD model from a CDN, serve the folder over a local HTTP server (or open `index.html` in a modern browser with internet access):

```bash
python -m http.server 8080
```

Then open `http://localhost:8080` in your browser, click **Enter or Upload**, and select a JPEG, PNG, or WebP image.

## Official GitHub Repository

- URL: `https://github.com/IT25102118/mobile-phone-detector-01.git`
- Branch: `main`
- Remote: `origin`

## Automatic Git Synchronization

This workspace includes an Antigravity workspace rule at `.agent/rules/git-workflow.md` (`trigger: always_on`).

- **When it runs**: Automatically at the start and end of every Antigravity agent task in this workspace.
- **How it starts**: Loaded automatically by Antigravity when a session opens in `d:\mobile-phone-detector`.
- **How to stop/disable**: Remove or rename `.agent/rules/git-workflow.md`, or change `trigger: always_on` to `manual`.
- **One-time authentication**: Git must be authenticated with GitHub (e.g., via Git Credential Manager or SSH) so `git fetch`, `git pull`, and `git push` can run without interactive prompts.

## Known Detection Limitations

- Only objects classified as `"cell phone"` by COCO-SSD with confidence `>= 0.50` are highlighted.
- Very small, heavily occluded, blurry, or unusually angled phones may be missed.
- Initial detection on a page load requires internet access to download the TensorFlow.js library and model weights.
