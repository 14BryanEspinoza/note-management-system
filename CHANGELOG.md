# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [2.1.0] - 2026-12-29

### Added

- OpenAPI 3.1.0 specification covering every REST API endpoint, served publicly at `GET /api/openapi.json`.
- Self-hosted Swagger UI at `GET /api/docs` (assets served from `/api/docs-assets`) using the new `swagger-ui-dist` dependency, with no external CDNs and no inline scripts in the documentation HTML.
- Supertest tests covering the OpenAPI document, Swagger UI page, initializer script and static documentation assets.
- English README translation (`README.en.md`) with a language switcher in both `README.md` and `README.en.md`, and API documentation links in the API section.
- GitHub issue templates for bug reports and feature requests (with an acceptance criteria/roadmap field) plus issue template configuration with a Discussions contact link.

## [2.0.0] - 2026-12-27

### Added

- Full-stack academic management system with a React 19 + Vite 8 frontend and an Express 5 + Sequelize 6 + SQLite backend written in strict TypeScript.
- Public landing page, session-based authentication, dashboard, student and grade management, academic reports with Chart.js and CSV export, contact inbox, light/dark theme, responsive design and print mode.
- Server-side sessions with scrypt password hashing, rate limiting, strict Zod validation, CORS allowlist, security headers, idempotent seed and a legacy `grado` migration script.
- Automated test suites (Vitest + Supertest, React Testing Library, Playwright + axe-core), Lighthouse CI, bundle audit without external CDNs, Docker Compose stack and GitHub Actions CI with `validate` and `e2e` jobs.
- Spanish README with demo credentials, screenshots, architecture, API, security and deployment documentation, plus production deployment on Vercel (frontend) and Railway (backend with persistent SQLite volume).
- Public demo seeded with fictional data (5 students and 15 grades) and verified production checks for API, browser smoke and Lighthouse.

[Unreleased]: https://github.com/14BryanEspinoza/note-management-system/compare/v2.1.0...HEAD
[2.1.0]: https://github.com/14BryanEspinoza/note-management-system/compare/v2.0.0...v2.1.0
[2.0.0]: https://github.com/14BryanEspinoza/note-management-system/releases/tag/v2.0.0
