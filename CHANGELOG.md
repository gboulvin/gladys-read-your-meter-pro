# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-16

### Added

- First version of the Read Your Meter Pro integration (cloud): one device per water meter with total, daily, monthly and forecast consumption in m³.
- `new_reading` scene trigger, `refresh_readings` scene action and `water_summary` dashboard widget.
- "Test the connection" action, Manifest texts in en, fr, de and es, docs and cover.

### Removed

- The template demo devices, Open-Meteo weather code and their tests.

[Unreleased]: https://github.com/gboulvin/gladys-read-your-meter-pro/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-read-your-meter-pro/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-read-your-meter-pro/releases/tag/v1.1.0
