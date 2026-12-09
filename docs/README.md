# RIGX docs map

## Living docs

| File | Owns | Update when |
|---|---|---|
| `CLAUDE.md` | Working rules for AI agents: roadmap order, model routing, checkpoints, commit rules | the working process changes |
| `AGENTS.md` | Rules for helper agents (DeepSeek via OpenCode) | the helper workflow changes |
| `README.md` | Entry point: stack, docs list, repo layout | a doc is added or the stack changes |
| `docs/01-business.md` | Business rules and customer wording (§2 tone rule) | a business rule or wording changes |
| `docs/02-architecture.md` | Modules, cross-cutting rules, decisions log | a module, decision or stack item changes |
| `docs/03-security.md` | Controls in place, rules every change keeps, open gaps | a control is added or closed |
| `docs/04-engineering-standards.md` | Code, test, git and doc standards | a standard changes |
| `docs/05-roadmap.md` | Phases, steps, status, owner decisions still needed | a step starts or ends, or a decision is made |
| `docs/06-operations.md` | Run, migrate, test, demo data, backups, production deploy | a command, setting or deploy step changes |
| `docs/07-gap-audit.md` | 13 Nov 2026 gap snapshot (historical) | never; current status is in `05-roadmap.md` |
| `docs/08-brand-direction.md` | Brand voice and visual direction plan | the brand plan changes |
| `docs/09-founder-playbook.md` | Owner's business and tax notes (for the owner, not code) | a legal or tax fact is checked with an accountant |
| `docs/10-ai-tooling.md` | Installed AI skills and MCP servers | a skill or MCP server is added or removed |
| `docs/11-launch-runbook.md` | The owner's launch steps (Arabic) | a launch step changes |
| `docs/12-policies.md` | Approved customer policy text (source for the admin) | the owner approves a policy change |
| `docs/design/storefront-kit.md` | Written UI rules, tokens and motion (§15 = Forge tokens) | a UI rule or token changes |
| `docs/checkpoints/4.11-phase-g-launch.md` | Current step (launch work): done, uncommitted, remaining | at each commit (see `CLAUDE.md`) |

## Who owns a rule that appears in several files
- Auth (email code + Google only): `01-business.md` §10.
- "جديد" / "مستعمل" wording and the customer tone: `01-business.md` §2.
- Quality gates (rules): `04-engineering-standards.md`. Commands: `06-operations.md`.
- Rate limits and step-up codes: `03-security.md`.
- Backups: `06-operations.md`.
- Policy numbers: `01-business.md` (rules). Policy wording for customers: `12-policies.md`.
- Design tokens: `design/storefront-kit.md` and `apps/web/src/app/globals.css`.
- Playwright flows: `06-operations.md`.

`CLAUDE.md` and `AGENTS.md` repeat a few rules on purpose so an agent sees them first. When a rule changes, change the owner file and these two.

## History (read only when needed)
- `docs/checkpoints/`: one file per roadmap step. The roadmap links the current one.
- `docs/briefs/` and `docs/reports/`: helper-agent work (briefs given, reports returned).
- `docs/audits/`: dated snapshots of UI and code reviews. Some items are done; check the roadmap.
- `docs/07-gap-audit.md`: the first gap audit (13 Nov 2026).

## Open owner questions
See "Owner decisions still needed" in `docs/05-roadmap.md`.
