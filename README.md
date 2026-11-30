# School transport application: practice service

A small practice service built with the Government of Ireland Design System and two Spring Boot services. It is not a real government service.

## What it does

A parent applies for a school transport place in three steps: their details, their child and school, then a check-and-submit page. The service returns a reference number.

| Part | Stack | Port |
|---|---|---|
| `web/` | React 19, Vite, Redux Toolkit, `@ogcio/design-system-react`, `@ogcio/theme-govie` | 5180 |
| `applications-service/` | Java 17, Spring Boot 2.6, Spring Data JPA, H2, Bean Validation | 8091 |
| `schools-service/` | Java 17, Spring Boot 2.6 | 8092 |

The front end calls both services through the Vite proxy. The applications service calls the schools service to check the school exists before it saves an application.

## Run it

Needs Java 17, Node 22 or later, pnpm and Google Chrome.

```bash
./mvnw test
```

```bash
cd web && pnpm install && pnpm test && pnpm e2e
```

`pnpm e2e` starts both Java services and the front end, then runs the Playwright tests in Chrome. It includes an axe accessibility check.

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

## Notes

- Spring Boot 2.6 uses `javax.*` packages, not `jakarta.*`.
- The design system React library is alpha. Versions are pinned in `web/package.json`.
- The form uses the native `Select` for its built-in keyboard and screen reader support. The library marks it deprecated in favour of `SelectNext`.
- The `Header` still uses the legacy `title` prop and logs a warning. Moving it to the composable API is the next change.
