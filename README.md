# salary-management-assessment

- `backend/` - Rails 8.1 API (Ruby 3.4.7, SQLite)
- `frontend/` - React app built with Vite

## Setup

```sh
cd backend && bundle install && bin/rails db:prepare
bin/rails db:seed   # 5 countries, 24 jobs, 10,000 employees (override with EMPLOYEE_COUNT)
cd ../frontend && npm install
```

## Run

In two terminals:

```sh
cd backend && bin/rails server    # http://localhost:3000
cd frontend && npm run dev        # http://localhost:5173
```

Vite proxies `/api` requests to the Rails server.

## API

See [docs/API.md](docs/API.md).

## Test API

`GET /api/v1/test`

```json
{ "status": "ok", "message": "Hello from Rails API" }
```

Run the backend tests with `cd backend && bundle exec rspec`. SimpleCov writes a
coverage report to `backend/coverage/index.html`. To fail the run below 100%
coverage, use `ENFORCE_COVERAGE=1 bundle exec rspec`.

Run the style check with `cd backend && bundle exec rubocop`. `bin/ci` runs both.
