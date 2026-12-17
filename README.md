# Playwright UI Tests

[![Playwright Tests](https://github.com/gilav115/playwright-ui-tests/actions/workflows/playwright.yml/badge.svg)](https://github.com/gilav115/playwright-ui-tests/actions/workflows/playwright.yml)
[![Code Quality Check](https://github.com/gilav115/playwright-ui-tests/actions/workflows/build.yml/badge.svg)](https://github.com/gilav115/playwright-ui-tests/actions/workflows/build.yml)

A Playwright and TypeScript UI suite for [Conduit](https://conduit.bondaracademy.com),
the RealWorld demo application. 22 tests covering registration, sign in,
articles, comments and following, run on each of three browsers.

It is written to show how a suite is put together rather than to chase coverage:
page objects behind a navigation contract, reusable components, lazy fixtures,
data factories, and an API client used to reach the starting state instead of
clicking through it.

## Quick start

```bash
git clone https://github.com/gilav115/playwright-ui-tests
cd playwright-ui-tests
npm install
npx playwright install
npm test
```

That is the whole setup. The tests point at the public Conduit demo by default,
so there is nothing to install or run locally first.

Requires Node 22 or newer, which is what `engines` in `package.json` declares.

## Running tests

```bash
npm test                 # lint, then all three browsers
npm run test:chrome      # chromium only
npm run test:firefox
npm run test:safari
npm run typecheck        # what CI gates on, alongside lint
npm run report           # open the last HTML report
```

`npm test` lints first and stops there if lint fails, before running a single
test. The full run takes about a minute.

Playwright's own commands work as usual:

```bash
npx playwright test --ui                            # interactive mode
npx playwright test --headed                        # watch it run
npx playwright test tests/specs/auth                # one folder
npx playwright codegen https://conduit.bondaracademy.com   # record a locator
```

## How it fits together

```
config/env.ts                   where the tests point, overridable by .env
playwright.config.ts            projects, timeouts, artefacts

tests/
  specs/auth/                   registration, sign in, the full journey
  specs/article/                write, edit, delete, comment, follow
  pages/contracts/base.page     every page owns a navbar and an element check
  pages/contracts/navigable     pages with their own URL: navigate and verify
  pages/*.page.ts               one class per page
  components/                   navbar and article preview, shared across pages
  fixtures/base.fixture.ts      newUser, api, and the factories
  fixtures/api.fixtures.ts      REST client for reaching a known state
  utils/                        user and article factories, session seeding
  types/                        the shapes that cross those boundaries
```

**Page contracts.** `BasePage` gives every page a navbar and an abstract
element check. `NavigablePage` adds `buildPath()` and `navigate()` on top, so a
route lives in exactly one place and `verifyIsLoaded()` checks the URL in full
before checking content. Every page extends `NavigablePage`; `BasePage` is the
seam for anything later that has no URL of its own, a modal for instance. No
test builds a URL.

**API first, UI second.** A test that is about editing an article should not
spend its first twenty seconds registering and publishing through forms.
`ConduitApi` does that over REST, `seedSession` puts the token into the browser
before the app boots, and the test starts at the thing it is actually testing.
`authenticate` and `createArticle` assert success and unwrap the body, while
the raw methods hand back the response itself for anything that needs to read a
status code.

**Isolation.** Every test makes its own user, derived from `randomUUID` rather
than `Math.random`, which is seeded per process and so guarantees nothing across
parallel workers. The worker index is appended to tell apart identities built
within one test. Nothing is shared or reused, which is what lets `fullyParallel`
stay on, and no fixture does any work until a test asks for it by name.

## Where the tests point

Two variables, both optional.

| Variable | Default | Description |
|---|---|---|
| `BASE_URL` | `https://conduit.bondaracademy.com/` | The application under test |
| `API_URL` | `https://conduit-api.bondaracademy.com/api/` | Its REST API |

`.env` is gitignored. There are no credential variables: every test creates the
account it needs, with a generated password.

### Against your own instance

The hosted demo is the default, so this is the only case that needs anything.
Copy `.env.example` to `.env` and fill in both values.

```bash
cp .env.example .env
```

```
BASE_URL=http://localhost:4200
API_URL=http://localhost:8000/api/
```

`BASE_URL` is the site the browser opens. `API_URL` is the REST root the fixtures
call directly for setup, which is a different port in most Conduit builds, so
check both rather than assuming one derives from the other. Leaving a value blank
is the same as not setting it: the default applies.

Your instance has to be a Conduit build with the standard RealWorld API, since
the page objects expect its routes and the fixtures expect its endpoints.
Anything that diverges, a hash router for example, needs the paths in
`tests/pages/*.page.ts` adjusted to match.

RealWorld publishes no container image for the frontend or the backend, so
running it locally means building a community implementation from source. That is
why this suite points at the hosted demo instead of shipping a compose file.

## Reports and debugging

A failing test keeps a trace, a screenshot and a video. Retries are off, so a
failure is a failure and nothing is hidden behind a second attempt.

```bash
npx playwright show-report
npx playwright show-trace test-results/<test>/trace.zip
```

CI uploads one HTML report per browser as artefacts, kept for 30 days.

## Continuous integration

Two workflows run on every push and pull request to `main`.

- **Code Quality Check** runs ESLint and `tsc --noEmit`.
- **Playwright Tests** runs chromium, firefox and webkit as three parallel jobs
  inside `mcr.microsoft.com/playwright`, the official image, which already
  carries the browsers and their system libraries. Only `npm ci` runs at job
  time, so each job finishes in about a minute and all three together take
  roughly as long as one.

Actions are pinned by commit SHA. Dependabot watches npm and the actions weekly.

## Known restrictions

**Playwright is pinned to 1.64.0 exactly.** 1.65 regressed WebKit click
handling: actions report the `<html>` element as intercepting pointer events
over buttons that are genuinely clickable, so every click retries until the test
times out, while `document.elementFromPoint` at the same coordinates returns the
button. Running this suite on each release, on the same WebKit 27.2 build, gives
all 22 WebKit tests passing on 1.64 and 16 of them failing on both 1.65 and
1.66. Raise the pin, and the CI image tag with it, once WebKit clicks work
again.

**The target is a shared public demo.** `conduit.bondaracademy.com` exists to be
automated against: its own page title is "Conduit | Practice Test Automation",
and Bondar Academy runs their Playwright and Cypress lessons against these two
hosts. No rate limit is published.

It is still one small shared instance. Run the full suite back to back often
enough and it starts dropping connections, which surfaces as `ECONNRESET` on
`POST /api/users` or a page that never finishes loading, not as an assertion
failure. That is the host, not the suite. Give it a minute, or point `BASE_URL`
and `API_URL` at your own instance if you are going to run it hard.

The official RealWorld demo is not an option: `demo.realworld.io`,
`demo.realworld.how` and `api.realworld.io` are all dead. `api.realworld.show`
is alive and the project states it is for public use, but its seed articles
regenerate per request, so it is not a drop in swap for a suite that writes data
and reads it back.

## Licence

ISC. See [LICENSE](LICENSE).
