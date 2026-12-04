# API

Base path: `/api/v1`. Requests and responses are JSON. There is no authentication yet.

## Employees

| Method | Path | Purpose |
|---|---|---|
| GET | `/employees` | List |
| GET | `/employees/:id` | View |
| POST | `/employees` | Add |
| PATCH | `/employees/:id` | Update |
| DELETE | `/employees/:id` | Delete (permanent) |

List parameters: `q` (name or email), `country_id`, `job_id`, `department`, `status`,
`sort` (`full_name`, `annual_salary`, `created_at`), `direction` (`asc`, `desc`),
`page`, `per_page` (default 25, max 100). Sorting by salary compares raw numbers,
so combine it with `country_id` to stay within one currency.

Create and update body:

```json
{
  "employee": {
    "full_name": "Ravi Kumar",
    "email": "ravi@example.com",
    "country_id": 1,
    "job_id": 1,
    "salary_amount": 200000,
    "currency_code": "INR",
    "pay_frequency": "monthly",
    "status": "active"
  }
}
```

- `salary_amount` is per pay period; responses also include `annual_salary`.
- `pay_frequency`: `weekly`, `biweekly`, `monthly`, `annual`.
- `status`: `active`, `on_leave`, `terminated`.
- The job title comes from the job referenced by `job_id`.

## Lookups (for form dropdowns)

- `GET /countries`
- `GET /jobs`

## Salary insights

All salary figures are annual, reported per currency, and exclude terminated employees.

| Path | Returns |
|---|---|
| `/insights/countries/:country_id/salaries` | Headcount, min, max, average, median and total payroll |
| `/insights/countries/:country_id/salaries?job_title=Software%20Engineer` | The same for one job title (exact match, all levels) |
| `/insights/countries/:country_id/breakdown?group_by=job_title` | Stats per `job_title` (default), `department` or `level` |
| `/insights/overview` | Headcount by status, and headcount and payroll per country |

## Errors

| Status | Body |
|---|---|
| 400 | `{ "error": "..." }` for a missing payload or bad `group_by` |
| 404 | `{ "error": "Employee not found" }` |
| 409 | `{ "error": "Record already exists" }` |
| 422 | `{ "errors": { "email": ["has already been taken"] } }` |
