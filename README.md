# Nuvia Status

Public status page for Nuvia. No database: a scheduled GitHub Actions job checks
every service, writes the results to the `status-data` branch, and a static
React site (GitHub Pages) reads those files.

## Layout

| Folder | Purpose |
|---|---|
| `config/` | The one list of services and how each is checked |
| `shared/` | Types and validation rules used by both monitor and site |
| `monitor/` | The checker (Node + TypeScript), run by GitHub Actions |
| `web/` | The status site (React + Vite + Tailwind CSS) |
| `docs/` | Architecture and how to post an incident |
| `.github/` | Workflows and issue templates |

## Incidents

Announce an incident by opening a GitHub Issue from the incident template.
See `docs/RUNBOOK-incidents.md`.
