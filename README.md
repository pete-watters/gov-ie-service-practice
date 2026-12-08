# School transport application: practice service

A small demo built with the Government of Ireland Design System and two Spring Boot services. It carries Cteic branding and a demo banner. It is not a government service and is not affiliated with any department.

Live demo: <https://transport-demo.pete-9c4.workers.dev>. It is hidden from search engines. Do not enter real details: submissions live in memory and are deleted when the demo restarts.

## What it does

A parent applies for a school transport place in three steps: their details, their child and school, then a check-and-submit page. The service returns a reference number.

| Part | Stack | Port |
|---|---|---|
| `web/` | React 19, Redux Toolkit, webpack 5, Babel, MUI, `@ogcio/design-system-react`, `@ogcio/theme-govie` | 5180 |
| `applications-service/` | Java 17, Spring Boot 2.6, Spring Data JPA, H2, Bean Validation | 8091 |
| `schools-service/` | Java 17, Spring Boot 2.6 | 8092 |
| `deploy/` | Cloudflare Worker and two Containers | n/a |

The front end calls both services through the webpack dev server proxy. The applications service calls the schools service to check the school exists before it saves an application. The school field is an MUI Autocomplete, so a parent can search by name or county.

## Spec checklist

| Skill | Where |
|---|---|
| React with Redux (Flux) | `web/src/store.ts`: Redux Toolkit slice and thunks |
| Material UI (MUI) | `web/src/app.tsx`: `Autocomplete` for the school search, themed in `web/src/main.tsx` |
| Node and npm tooling | pnpm, webpack dev server, Vitest and Playwright all run on Node |
| JSX | `web/src/app.tsx` |
| Babel | `web/babel.config.js`: preset-env, preset-react, preset-typescript |
| Webpack | `web/webpack.config.js`: Babel loader, CSS extraction, dev server proxy |
| JavaScript (ES6 and later) | TypeScript compiled to ES2022: modules, async/await, destructuring |
| MVC | Spring MVC `@RestController` classes in both services |
| Java 8 and above | Java 17: records, streams, `Optional`, lambdas |
| Microservices (Java) | Two services; applications calls schools over REST with `RestTemplate` |
| Spring Boot 2.6 | Parent `2.6.15` in `pom.xml`; `javax.*` imports |
| CSS and HTML | `web/src/cteic-theme.css`, `web/index.html` |
| Government Design System | Header, Footer, Phase Banner, Progress Stepper, form fields, Alert |
| Front-end unit testing | Vitest in `web/src/*.test.ts` |
| End-to-end testing | Playwright with axe (WCAG 2.2 AA rules) in `web/e2e/` |

## Accessibility, layout and motion

- WCAG 2.2 AA plus axe best-practice rules run on every step, the error state, the confirmation and both status pages.
- Each step's heading takes focus when it opens, and the page title names the step. A failed Continue moves focus to an error summary that links to each field.
- A skip link, and a polite live region for submitting, starting services and the confirmation.
- The form keeps to two thirds of the page. On phones the buttons and the check-your-answers list stack, with no sideways scrolling at 320 pixels.
- The footer sits at the bottom of short pages.
- Motion follows petewatters.ie: a soft fade-up as each step arrives, and a spinning Cteic mark while a service starts. All of it stops under `prefers-reduced-motion`.
- Unknown addresses return a 404 status with the design system's "Page not found" page. If the services do not start, the "Service unavailable" page offers Try again.

## Run it

Needs Java 17, Node 22 or later, pnpm and Google Chrome.

```bash
./mvnw test
```

```bash
cd web && pnpm install && pnpm test && pnpm e2e
```

`pnpm e2e` starts both Java services and the front end, then runs the Playwright tests in Chrome with axe accessibility checks. Set `BASE_URL` to run them against the live demo.

To run it by hand, start each service in its own terminal:

```bash
./mvnw -pl schools-service spring-boot:run
```

```bash
./mvnw -pl applications-service spring-boot:run
```

```bash
cd web && pnpm dev
```

Then open <http://localhost:5180>.

## Deploy

```bash
cd deploy && pnpm install && pnpm run deploy
```

Docker must be running. The script builds both jars and the web bundle, then Wrangler builds the container images and deploys. Use `pnpm run deploy`: plain `pnpm deploy` is a built-in pnpm command.

- Each container runs one instance and sleeps after 15 minutes idle. The web app retries 502, 503 and 504 responses for about 20 seconds while one starts.
- Containers have no internet access. The applications service reaches the schools service at `http://schools.internal`, which the Worker routes to the schools container.
- Every response carries `X-Robots-Tag: noindex, nofollow`.

## Notes

- Spring Boot 2.6 uses `javax.*` packages, not `jakarta.*`.
- The design system React library is alpha. Versions are pinned in `web/package.json`.
- The school search uses MUI's `Autocomplete`, labelled by the design system's `FormFieldLabel`, so the two libraries share one form.
- webpack passes its mode to Babel. Without that, Babel 8 compiles development JSX into the production bundle and the page renders blank.

## Licence

MIT. See [LICENSE](LICENSE).
