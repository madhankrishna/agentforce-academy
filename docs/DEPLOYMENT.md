# Deployment

The academy is **login-free and database-free**. Learners need no account; their progress
(completed lessons, quiz scores, notes, bookmarks, achievements) is stored only in their own
browser (localStorage). Nothing about learners is sent to or stored on the server.

## Requirements
Node.js ≥ 20. No database.

## Environment variables (all optional)
| Var | Notes |
|---|---|
| `SITE_URL` | Public URL, used for the sitemap and metadata |
| `ANTHROPIC_API_KEY` | Enables AI grading of checkpoint answers against the same rubric (rubric grading otherwise). Note: answers are then sent to the model provider for grading. |
| `EVALUATOR_MODEL` | Model id for the grader (default `claude-sonnet-5-5`) |

## Local
```bash
npm install          # also copies the SQL Lab's wasm files into /public
npm run dev          # http://localhost:3000
```

## Vercel (recommended, free tier works)
1. Push the repo to GitHub and import it into Vercel.
2. Optionally set `SITE_URL` (and `ANTHROPIC_API_KEY`).
3. Deploy. No database or other services to configure.

## Any Node host / Docker
`npm ci && npm run build && npm start` (port 3000), or `docker compose up --build`.

## Quality checks (run before every deploy / in CI)
`npm run content:check && npm run rubrics:check && npm run typecheck && npm run lint && npm run build`

## Adding or changing lessons
1. Edit or add `content/lessons/<slug>.md` (copy an existing lesson as a template).
2. For a new lesson, add it to its module in `content/curriculum.yaml` with `status: full`.
3. To flag a lesson after a Salesforce release, add `outdatedNote: "…"` (and optionally `releaseTag: "Spring '27"`) to its frontmatter.
4. Run `npm run content:check && npm run rubrics:check`, then redeploy.

## Learner data & privacy
- Progress lives in each learner's browser under the key `academy-progress-v1`.
- Learners can **export** a backup file, **import** it on another device, or **reset** it from *My Progress*.
- Clearing browser data or using another browser starts fresh.
- The server grades checkpoint answers, quizzes and lab submissions statelessly and keeps no copy.
