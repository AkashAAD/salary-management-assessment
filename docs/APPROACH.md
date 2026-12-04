# Approach

Design notes for the salary management app. See also the [README](../README.md) (setup)
and [API reference](API.md).

## Goal

An HR user can add, view, update and delete employees, and understand salaries by
country and job title, with about 10,000 employees.

## Plan

The work was built in small steps, visible in the git history:

1. Minimal Rails API and Vite React app, connected by a test endpoint.
2. Data model, then RSpec and seed data.
3. Employee and insight APIs, without UI.
4. Test coverage, style checks and refactoring.
5. React UI on top of the finished API.

## Architecture

```mermaid
flowchart LR
  subgraph FE[React + Vite]
    Pages[features: employees, insights] --> Client[Axios client]
  end
  subgraph BE[Rails API]
    C[Controllers] --> Q[Query objects]
    C --> S[Serializer]
    C --> M[Models]
    Q --> M
  end
  Client -- "/api/v1 JSON" --> C
  M --> DB[(SQLite)]
```

```mermaid
erDiagram
  COUNTRIES ||--o{ EMPLOYEES : has
  JOBS ||--o{ EMPLOYEES : has
  COUNTRIES { string name string iso_code }
  JOBS { string title string department string level }
  EMPLOYEES {
    string full_name
    string email
    decimal salary_amount
    string currency_code
    string pay_frequency
    string status
  }
```

## Key decisions and trade-offs

| Decision | Why | Cost |
|---|---|---|
| SQLite | No setup for reviewers | One writer at a time; use PostgreSQL for concurrent production use |
| `salary_amount` is per pay period, annualized in SQL | Keeps what is actually paid, while comparisons stay fair | Salary sorting and statistics compute an expression for each row |
| Statistics grouped by currency | Adding different currencies would be wrong | No organization-wide salary total |
| Insights exclude terminated employees, include those on leave | Reflects the current workforce | No historical view |
| Countries and jobs as tables | Consistent titles for reliable averages | The UI cannot add new ones |
| Permanent delete | Matches the requirement | No audit trail; marking as terminated is the alternative |
| Query objects and one serializer | Thin controllers, logic testable on its own | A few more files |
| Hand-written pagination and a small `useAsync` hook | Few dependencies, easy to follow | No client-side caching |
| JavaScript, not TypeScript | Kept the Vite template as scaffolded | No static type checks |

## Performance

Median response times, measured locally in development with 10,000 employees:

| Request | Time |
|---|---|
| Employee list | 3 ms |
| Name or email search | 4 ms |
| Sort by salary, page 200 | 8 ms |
| Country salary summary | 3 ms |
| Overview | 6 ms |

- The list is paginated on the server (25 by default, at most 100) and preloads country
  and job to avoid N+1 queries.
- Statistics are aggregated in the database. The median reads only the middle one or two rows.
- `country_id`, `job_id` and `email` are indexed.
- Seeds insert in batches of 1,000.
- The UI loads form, detail and chart code only when needed.

At much larger volumes: search uses `LIKE '%term%'`, which cannot use an index (consider
full-text search); salary sorting would benefit from a stored annual salary column; and
overview figures could be cached.

## Testing

| | Tests | Coverage |
|---|---|---|
| Backend (RSpec) | 63 | 100% lines and branches |
| Frontend (Vitest, Testing Library) | 40 | 99% lines, 96% branches |

Calculation rules are tested on the query objects; request specs check the HTTP contract.
Frontend tests render real routes against a fake API. Test data is fixed and backend tests
run in random order. Run `bin/ci` in `backend/` and `npm run ci` in `frontend/`.

There are no browser end-to-end tests.

## AI usage

Built with Claude Code. The developer set the direction step by step; the AI wrote code,
tests and documentation, and proposed defaults such as the enum values, annualized
statistics and currency grouping.

Prompts used, summarized in order:

1. Create a minimal Rails API and a React app with Vite, plus a test API.
2. Create migrations and models for the given countries, jobs and employees schema.
3. Use RSpec instead of the default tests.
4. Seed about 10,000 employees with countries and jobs.
5. Design the backend for the employee management and salary insight requirements.
6. Write tests for the whole backend using SimpleCov.
7. Strictly maintain meaningful, fast, deterministic tests and readable, maintainable code.
8. Build the UI with React Router, React Hook Form, Recharts, TanStack Table, shadcn/ui
   and Axios, under the same quality rules.

## Not done yet

- Authentication and role-based access. This is required before real salary data is used.
- Hire date and salary history, for tenure and trend insights.
- Exchange rates for cross-country comparison.
- Deployment setup.
