# Project status (updated 2026-11-30)

**Change on 2026-11-30:** sign-in, user accounts, the database and the admin page were removed at the owner's request. The academy is now open to everyone with no login and no tracking; each learner's progress is stored only in their own browser (with export/import/reset). Lessons are managed by editing content files.

## Completed
| Deliverable | Status |
|---|---|
| 1. Website architecture | ✅ `docs/ARCHITECTURE.md` |
| 2. Curriculum & topic hierarchy | ✅ 3 parts · 24 modules · 61 lessons (`docs/CURRICULUM.md`) |
| 3. Working responsive website | ✅ Next.js 15 + TypeScript + Tailwind; no database; desktop, mobile, light/dark |
| 4. Complete homepage | ✅ Hero + all 10 required sections |
| 5. Separate Admin / Developer / Architect paths | ✅ All three paths fully interactive (0 outline lessons) |
| 6. Beginner → expert progression | ✅ Four levels; level tracking on dashboard |
| 7. Real-world end-to-end project | ✅ Northwind retail assistant, 5 phases, sample data, Apex/Flow/SQL/JSON, test scenarios, enterprise templates |
| 8. Interactive lessons | ✅ 61/61 lessons with the 16-part structure |
| 9. Quiz & assessment system | ✅ 65 graded checkpoints (text + code), server-graded quizzes, retry gating |
| 10. Progress tracking | ✅ In the learner's browser only: completion, resume, level, scores, streaks, 11 achievements, project tasks, notes, bookmarks; export/import/reset |
| 11. Developer playground | ✅ Apex review (analyzer), runnable SQL Lab, JSON validator, debugging scenarios |
| 12. Administrator playground | ✅ 5 simulations (rollout, streams, identity resolution, subagent routing, permissions) |
| 13. Interview preparation | ✅ 4 tracks, model answers, mock interviews, plus lesson-level questions |
| 14. Certification preparation | ✅ Agentforce Specialist, Data 360 Consultant (objectives, plans, revision, readiness quizzes) |
| 15. Searchable glossary | ✅ 33 terms, cross-linked to lessons |
| 16. Technical resource library | ✅ Verified official links + release timeline + admin release notes |
| 17. User authentication | ⛔ Removed by request — the academy is open, no accounts |
| 18. Content management | ✅ Structured content files (Markdown/YAML) with validation; outdated flags via `outdatedNote` frontmatter; redeploy to publish |
| 19. Deployment documentation | ✅ `docs/DEPLOYMENT.md`, Dockerfile, docker-compose (no database) |

## Quality gates (all passing)
- `npm run content:check` — 61 lessons validated (schema, required sections, cross-links)
- `npm run rubrics:check` — every checkpoint passes its ideal answer and fails a vague one (65/65)
- `npm run typecheck`, `npm run lint`, `npm run build`
- Smoke test: all 61 lessons, 24 modules and every section page return 200
- End-to-end in a real browser: checkpoint → quiz → completion gating → dashboard, all without an account

## Known limitations
- Exercises marked **Simulated** run in the academy, not in a Salesforce org; org labs are optional and clearly labelled.
- Checkpoints are graded by a published keyword rubric; set `ANTHROPIC_API_KEY` to enable AI grading against the same rubric.
- The Apex analyzer checks patterns; it does not compile Apex. The SQL Lab uses SQLite on simulated data.
- Code labelled **Illustrative** (Data 360 API paths, ConnectApi names, `sf agent` commands, Agent Script syntax, SDK calls) must be checked against current Salesforce docs — these areas change every release.
- Data 360 Consultant exam weights shown are the pre-March-2026 figures, labelled as such.
- Progress doesn't follow a learner across devices automatically; they can export/import a backup file.
- Not yet deployed to a public host; follow `docs/DEPLOYMENT.md`.

## Suggested next steps
1. Deploy (Vercel or Docker) — no database or accounts to set up.
2. Enable AI grading with an API key if you want more flexible answer evaluation.
3. Re-verify terminology and illustrative code at each Salesforce release (add `outdatedNote` to affected lessons).
4. Add more quiz questions per lesson over time (current minimum is 3–5).
