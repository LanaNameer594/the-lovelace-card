# The Lovelace Card

An independent creative computing project exploring the history of women in computing through an interactive reconstruction of the IBM 80-column punched card.

## Overview

Named after Ada Lovelace, the project explores the relationship between early computing artifacts, information representation and the contributions of women to the development of programming.

## Features

- Programmatically generated SVG punch card with 960 punch positions.
- Interactive historical chapters.
- Dynamic content rendering.
- Responsive editorial layouts.
- Archival photography and historical references.
- Keyboard navigation and smooth scrolling.
- Data-driven chapter index and source generation.

## Technologies

- HTML5
- CSS3
- Vanilla JavaScript
- SVG
- DOM API
- Vitest

## Automated Testing

The project's computational core is tested using Vitest.

The test suite verifies character mappings, message
validation, card dimensions, encoding and decoding,
unsupported punch patterns, and edge cases.

- npm test — Run unit tests
- npm run test:watch — Run tests in watch mode
- npm run test:coverage — Generate a coverage report

## Design

The visual identity combines archival materials, experimental editorial typography and a restrained color palette. The interface uses IBM Plex Sans and Pinyon Script.

## Historical Accuracy

The interactive punch card is an illustrated reconstruction. Its decorative punch pattern does not currently represent an encoded historical computer program.

Historical references and image credits are available within the exhibition.

## Development Roadmap

- Interactive punched-card encoder and decoder.
- Historical timeline.
- Persistent reading progress.
- Modular JavaScript architecture.
- TypeScript integration.
- Automated testing.
- Accessibility and performance optimization.

## Version

**v1.0.0 — Initial interactive exhibition**

An independent computer science project combining historical research, graphic design and frontend development.

**v1.1.0 — Encoding Lab**

An interactive laboratory exploring the computational
principles behind IBM punched cards.

- Historical alphanumeric character encoding
- Real-time generation of 80-column punched cards
- Manual punching and reverse decoding
- Interactive column inspection
- Input validation and unsupported pattern detection
- SVG export
- Responsive layout and typography refinements
- Improved historical image loading