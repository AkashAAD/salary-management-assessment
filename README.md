# salary-management-assessment

- `backend/` - Rails 8.1 API (Ruby 3.4.7, SQLite)
- `frontend/` - React app built with Vite

## Setup

```sh
cd backend && bundle install && bin/rails db:prepare
cd ../frontend && npm install
```

## Run

In two terminals:

```sh
cd backend && bin/rails server    # http://localhost:3000
cd frontend && npm run dev        # http://localhost:5173
```

Vite proxies `/api` requests to the Rails server.

## Test API

`GET /api/v1/test`

```json
{ "status": "ok", "message": "Hello from Rails API" }
```

Run the backend tests with `cd backend && bundle exec rspec`.
