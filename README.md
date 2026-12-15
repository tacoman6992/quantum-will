# QUANTUM WILL — Reality Alignment Engine

A free, mobile-first progressive web app for intentions, reflection, and learning about quantum physics.

## Features
- Intention setting with a concrete next action
- Virtual pendulum animation (random visual prompt, not energy detection)
- Introductory quantum concept illustrations
- Prediction and observation journal
- Local browser storage and JSON export
- Offline caching after the first successful load

## Publish with GitHub Pages
This repository includes a GitHub Actions workflow at `.github/workflows/pages.yml`. On the first run, GitHub may ask you to enable Pages:
1. Open **Settings → Pages**.
2. Under **Build and deployment → Source**, select **GitHub Actions**.
3. Save. The workflow will publish the site on pushes to `main`.

The public site URL will be:
`https://tacoman6992.github.io/quantum-will/`

## Use on iPhone
Open the published URL in Safari, tap **Share**, then **Add to Home Screen**.

## Scientific note
This app distinguishes quantum physics from spiritual metaphor. It does not claim that thoughts control quantum events or external reality. Pendulum output is randomized and is not a measurement.

## Privacy
Journal entries are stored in browser local storage on the device and browser where they are created. Export your data before clearing browser data.


## Private AI gateway (optional)

The AI Guide can use a private Cloudflare Worker so the Gemini API key stays server-side. The app continues to work with its offline starter guide if you do not configure the gateway.

Follow [worker/README.md](worker/README.md) to create the Worker and add the two Cloudflare secrets. Never commit provider keys or app access codes to this repository. Cloudflare Workers Free has request limits; Gemini model quotas and possible charges are separate.
