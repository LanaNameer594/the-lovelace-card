# The Lovelace Card

An independent creative computing project exploring the history of women in computing through an interactive reconstruction of the IBM 80 column punched card.

**Deployment status:** Continuous integration passing. GitHub Pages deployment configured, awaiting production verification.

## About

Named after Ada Lovelace, The Lovelace Card explores how information was represented and processed before modern computing, while highlighting the women whose contributions helped shape the field.

I wanted to create an experience that was both a historical exhibition and an opportunity to experiment with the computational principles behind an early programming artifact.

## Features

### The Exhibition

* Interactive SVG punched card with historical chapter hotspots.
* Historical accounts accompanied by archival photographs and source references.
* Responsive editorial design inspired by historical computing artifacts.
* Accessible keyboard navigation.

### The Encoding Lab

* Real time alphanumeric encoding across 80 columns and 960 punch positions.
* Manual punching and reverse decoding.
* Individual column inspection and binary representation.
* Input validation and unsupported pattern detection.
* SVG export of generated punch cards.

## Technical Implementation

The project was originally developed using vanilla JavaScript and has since been migrated to TypeScript. It uses native browser APIs and SVG rather than a frontend framework.

The computational logic is separated from the user interface, allowing the encoding system to operate and be tested independently of the browser.

Shared utilities handle SVG generation and DOM access, while historical content is maintained in a dedicated data module. Styles are organized into separate files for easier maintenance.

## Technologies

* TypeScript
* HTML5 and CSS3
* SVG and DOM APIs
* Vite
* Vitest
* Playwright
* axe-core
* GitHub Actions
* GitHub Pages

## Running Locally

Node.js 24 is recommended.

Install dependencies:

```bash
npm ci
```

Start the development server:

```bash
npm run dev
```

Build and preview the production version:

```bash
npm run build
npm run preview
```

## Testing

The project currently contains 105 automated tests.

* 71 unit tests covering the computational core.
* 16 functional browser tests.
* 13 accessibility tests.
* 5 visual regression tests.

Computational core coverage is 98.43% for statements and lines, 96.55% for branches and 100% for functions.

```bash
npm test
npm run test:coverage
npm run test:e2e
npm run test:a11y
npm run test:visual
```

## Accessibility

Accessibility is part of the implementation rather than a separate feature. The website supports keyboard navigation, screen reader feedback, focus restoration, reduced motion preferences and responsive reflow at narrow viewport widths.

Automated accessibility tests use axe-core to identify violations against WCAG 2.2 AA. Manual evaluation is also necessary to assess accessibility beyond what automated tools can detect.

## Development and Deployment

Development takes place on the `development` branch, with `main` reserved for production.

GitHub Actions runs 100 automated tests alongside TypeScript checking and the production build. Visual regression tests are run separately because screenshots can differ between operating systems.

Successful builds on `main` are automatically deployed to GitHub Pages.

## Historical Accuracy

The exhibition's punched card is a graphic reconstruction. Its decorative pattern does not represent an encoded historical computer program.

The Encoding Lab implements an alphanumeric subset of historical IBM punched card encoding.

Historical references and image credits are available within the exhibition.

## Future Development

* Interactive historical timeline.
* Persistent reading progress.
* Additional historical chapters.
* Expanded browser testing and continued accessibility improvements.

## Version History

**v1.0.0 | Initial Exhibition**

Interactive punched card, historical chapters and archival content.

**v1.1.0 | Encoding Lab**

Alphanumeric encoding, manual punching, reverse decoding and SVG export.

**Architecture Modernization**

TypeScript migration, modular architecture, automated testing, accessibility improvements and continuous integration.

## Author

Designed, researched and developed by Lana Al-Shaikhli.
