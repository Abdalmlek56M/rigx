# RIGX Hardware

Online store + back-office for RIGX — new/used PC hardware, PC builds and services in Egypt.

| | |
|---|---|
| Backend | .NET 10 modular monolith · PostgreSQL 17 · EF Core |
| Frontend | Next.js (rebuilt from the approved design — roadmap phase 4) |
| Design | [Storefront kit](docs/design/storefront-kit.md) and [4.13 redesign checkpoint](docs/checkpoints/4.13-redesign.md) (the old canvas "المعتمد" is no longer the reference) |

## Docs (read in this order)
1. [Business & rules](docs/01-business.md) — what the store does and the rules code must follow
2. [Architecture](docs/02-architecture.md) — modules, layers, cross-cutting, decisions
3. [Security](docs/03-security.md) — controls in place, rules, open gaps
4. [Engineering standards](docs/04-engineering-standards.md) — code, tests, git, docs
5. [Roadmap](docs/05-roadmap.md) — phases and current status
6. [Operations](docs/06-operations.md) — run, migrate, test, production, backups
7. [Gap audit](docs/07-gap-audit.md) — historical snapshot from 13 Nov 2026
8. [Brand direction](docs/08-brand-direction.md) — brand voice and visual direction
9. [Founder playbook](docs/09-founder-playbook.md) — business and legal notes for the owner (not code)
10. [AI tooling](docs/10-ai-tooling.md) — installed skills and MCP servers
11. [Launch runbook](docs/11-launch-runbook.md) — the owner's launch steps
12. [Store policies](docs/12-policies.md) — approved customer policy text

More:
- [Design kit](docs/design/storefront-kit.md) — the written UI rules and tokens
- [Audits](docs/audits/) — dated UI and code reviews
- [Checkpoints](docs/checkpoints/) — one file per roadmap step
- [Briefs](docs/briefs/) and [reports](docs/reports/) — helper-agent history
- [Docs map](docs/README.md) — map of all docs

## Repository layout
```
src/Host/HardwareStore.Api   API host (composition root)
src/Modules/*                feature modules
src/Common/*                 shared building blocks
tests/HardwareStore.Api.Tests integration tests (real PostgreSQL)
docker/postgres              database init scripts
docs/                        the only documentation
```
