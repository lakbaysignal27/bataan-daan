# Bataan Daan

An independent road notice and rain forecast tracker for Bataan, starting with the Roman Expressway and Bagac–Mariveles Road.

Live site: https://lakbaysignal27.github.io/bataan-daan/ · Public repository: https://github.com/lakbaysignal27/bataan-daan

Bataan Daan is a community project, not an official road or emergency service. The site has no live DPWH or MBDA passability feed. No report in the tracker does not mean a road is open. Confirm road status with the responsible office before travel.

## What updates automatically

- **Rain forecast:** Open-Meteo model forecasts at Dinalupihan, Orani, Balanga City, Bagac, and Mariveles. Route cards show model temperature, wind, and the highest rain probability in the next three forecast hours near each endpoint.
- **PAGASA notices:** Bataan notices are read from the public Abiso Bataan snapshot. The feed is checked every 30 minutes; the browser refreshes the published JSON silently every 60 seconds while visible.
- **Road passability:** there is no connected official road-closure feed. Route status remains “No verified passability report in this tracker”; this is not an all-clear.
- **Reports:** the report button opens a public GitHub issue for review. A submitted report is not displayed as confirmed until a maintainer verifies it. Do not include personal information.

Official links:

- [Metro Bataan Development Office](https://bataan.gov.ph/departments/metro-bataan-development-office/) — the provincial office responsible for transport and traffic management.
- [MBDA stranded vehicle assistance](https://bataan.gov.ph/services/development-authority/stranded-vehicle-assistance/) — service information and office contact.
- [DPWH Bataan 1st DEO](https://www.youtube.com/@DPWHBataan1stDEO) and [DPWH Bataan 2nd DEO](https://www.youtube.com/@dpwhbataan2ndDEO) — official district channels.
- [Abiso Bataan](https://lakbaysignal27.github.io/abiso-bataan/) — the upstream PAGASA alert board.

GitHub Actions runs the checks, fetches forecast/advisory snapshots, and publishes the static site. There are no API keys or paid services. GitHub scheduling may be delayed, so this is not an emergency response guarantee.

## Local checks

Node.js 22 or newer is required. No package install is needed.

```powershell
node --test
node scripts/update.mjs
node scripts/build.mjs
```

The built site is in `_site/`. Software is MIT licensed. Open-Meteo data and other external sources keep their own terms.
