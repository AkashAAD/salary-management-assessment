# salary-management-assessment

- `backend/` - Rails 8.1 API (Ruby 3.4.7, SQLite)
- `frontend/` - React app built with Vite

## Demo

[Watch the demo video](docs/demo.mp4) (80 seconds, no audio).

## Setup

```sh
cd backend && bundle install && bin/rails db:prepare
bin/rails db:seed   # 5 countries, 24 jobs, 10,000 employees (override with EMPLOYEE_COUNT)
cd ../frontend && npm install
```

## Run

In two terminals:

```sh
cd backend && bin/rails server -p 3100    # http://localhost:3100
cd frontend && npm run dev        # http://localhost:5173
```

Vite proxies `/api` requests to `http://localhost:3100`. If Rails runs elsewhere, start
the frontend with `API_URL=http://localhost:3000 npm run dev`.

## API

See [docs/API.md](docs/API.md). Design notes, trade-offs and performance are in
[docs/APPROACH.md](docs/APPROACH.md).

## Test API

`GET /api/v1/test`

```json
{ "status": "ok", "message": "Hello from Rails API" }
```

Run the backend tests with `cd backend && bundle exec rspec`. SimpleCov writes a
coverage report to `backend/coverage/index.html`. To fail the run below 100%
coverage, use `ENFORCE_COVERAGE=1 bundle exec rspec`.

Run the style check with `cd backend && bundle exec rubocop`. `bin/ci` runs both.

## Frontend

React with React Router, React Hook Form, TanStack Table, Recharts, Axios and shadcn/ui.

```
frontend/src/
  api/         Axios client and one module per API resource
  features/    employees/ and insights/ screens
  components/  shared pieces; ui/ holds generated shadcn components
  hooks/       useAsync for loading data
  test/        test setup, fixtures and the fake API
```

Run all checks (lint, formatting, tests with coverage, build) with `cd frontend && npm run ci`.
Requires Node 22.22 or newer.
