# Playwright UI Tests

[![Playwright Tests](https://github.com/gilav115/playwright-ui-tests/actions/workflows/playwright.yml/badge.svg)](https://github.com/gilav115/playwright-ui-tests/actions/workflows/playwright.yml)
[![Code Quality Check](https://github.com/gilav115/playwright-ui-tests/actions/workflows/build.yml/badge.svg)](https://github.com/gilav115/playwright-ui-tests/actions/workflows/build.yml)

End to end UI tests for [Conduit](https://conduit.bondaracademy.com), the
RealWorld demo application. 21 tests per browser across registration, sign in,
articles, comments and following, on chromium, firefox and webkit.

Written with Playwright and TypeScript, using page objects behind a navigation
contract, lazy fixtures, data factories, and a REST client for test setup.

## Quick start

```bash
git clone https://github.com/gilav115/playwright-ui-tests
cd playwright-ui-tests
npm install
npx playwright install
npm run test:chrome
```

No configuration needed: the tests target the public Conduit demo by default.

Requires Node 22 or newer. On Linux, `npx playwright install --with-deps`
installs the system libraries the browsers need.

## Commands

| Command | What it runs |
|---|---|
| `npm run test:chrome` | chromium only |
| `npm run test:firefox` | firefox only |
| `npm run test:safari` | webkit only |
| `npm test` | lint, then all three browsers |
| `npm run test:ui` | Playwright's interactive mode |
| `npm run test:debug` | step through with the inspector |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run report` | open the last HTML report |

`test`, `test:chrome`, `test:firefox` and `test:safari` run lint first and stop if it fails.

## Layout

```
config/env.ts               target URLs, overridable by .env
playwright.config.ts        projects, timeouts, artefacts

tests/
  specs/auth/                 registration, sign in, the full journey
  specs/article/              write, edit, delete, comment, follow
  pages/contracts/            BasePage and NavigablePage
  pages/*.page.ts             one class per page
  components/                 navbar and article preview
  api/conduit.api.ts          REST client used for setup
  fixtures/base.fixture.ts    newUser, api, and the factories
  utils/                      factories, session seeding, randomness
  types/                      shapes shared across the above
```

## Design

**Routes live in one place.** `NavigablePage` is generic over the path segments
its page needs, so `ArticlePage` takes a slug and `HomePage` takes nothing, both
checked at compile time. `verifyIsLoaded()` asserts the full URL, not a
substring, then the page's own elements. No test builds a URL.

**Setup goes through REST.** `ConduitApi` registers users and publishes
articles, and `seedSession` writes the token into local storage before the app
boots, so a test starts at the behaviour it covers. `authenticate` and
`createArticle` assert their responses; the other methods return the response for
the caller to assert.

**Every test owns its data.** Identities and articles are derived from
`randomUUID`, so parallel workers cannot collide, and nothing is shared or reused
between tests. That is what `fullyParallel` rests on.

**Writes are read back.** After creating, editing or deleting through the UI,
the tests load the page again and assert a second time, so an optimistic render
over a failed request does not pass.

## Configuration

| Variable | Default | Description |
|---|---|---|
| `BASE_URL` | `https://conduit.bondaracademy.com/` | The application |
| `API_URL` | `https://conduit-api.bondaracademy.com/api/` | Its REST API |

Both are optional and `.env` is gitignored. A blank value means the default.
There are no credential variables: every test creates its own account with a
generated password.

To use your own instance, copy `.env.example` to `.env` and set both. `API_URL`
keeps its `/api/` suffix and trailing slash, since the client appends relative
paths to it.

The tests target the Angular reference frontend: they read the `jwtToken` local
storage key, match that build's message strings, and expect 403 on a failed sign
in where the RealWorld spec says 422. Another implementation needs those three
adjusted.

## Debugging a failure

`retries` is 0. Each failure keeps a trace, a screenshot and a video.

```bash
npx playwright show-report
npx playwright show-trace test-results/<test>/trace.zip
```

Page objects and the API client pass a message to every assertion, so the
failure names the element and the expectation.

## CI

Two workflows run on every push and pull request to `main`, and on demand.

- **Code Quality Check**: ESLint and `tsc --noEmit`.
- **Playwright Tests**: chromium, firefox and webkit as three parallel jobs in
  `mcr.microsoft.com/playwright`, which already carries the browsers.

Both declare `permissions: contents: read`. Actions are pinned by commit SHA.
Dependabot watches npm and the actions weekly. Reports upload on failure only,
for 7 days, because traces record request headers.

## Notes

`@playwright/test` is pinned to 1.64.0 exactly. On 1.65 and 1.66, 16 of the 21
webkit tests fail: actions report `<html>` as intercepting pointer events over
buttons that `document.elementFromPoint` resolves to the button.

`workers` is 2. The default target serves more concurrency unreliably, which
appears as `ECONNRESET` on `POST /api/users` or an empty page rather than a
failed assertion.

## Licence

ISC. See [LICENSE](LICENSE).
