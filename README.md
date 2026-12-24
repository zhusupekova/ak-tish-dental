# AK-TISH

Bilingual dental website with a 3D tooth model, installment calculator and appointment form.

[Live demo](https://zhusupekova.github.io/AK-TISH/) · [Portfolio](https://zhusupekova.github.io/) · [Browser test](tests/preview.test.mjs)

![AK-TISH desktop preview](docs/preview.jpg)

## Walkthrough

A dental clinic website in Russian and Kyrgyz. Switch languages, interact with the tooth model and explore installment options before opening the booking form.

## Code guide

- [Three.js scene and offscreen rendering control](src/components/ToothHeroCanvas.tsx)
- [Installment inputs and repayment calculations](src/components/InstallmentCalculator.tsx)
- [Booking flow and form validation](src/components/BookingSection.tsx)

## Run locally

Use Node.js 22.13 or newer and npm.

```sh
npm ci
npm run dev
```

Open the local URL printed by the development server.

The booking form is a demonstration. Use fictional details. The site does not confirm appointments with a clinic.

## Verification

The browser test starts a local preview of the production build and checks a user interaction in Chrome. Install Google Chrome before running it.

```sh
npm run lint
npm run build
npm test
```

The same steps run in [GitHub Actions](.github/workflows/verify.yml).
