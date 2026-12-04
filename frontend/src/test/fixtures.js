export const countries = [
  { id: 1, name: 'India', iso_code: 'IN' },
  { id: 2, name: 'United States', iso_code: 'US' },
]

export const jobs = [
  { id: 10, title: 'Software Engineer', department: 'Engineering', level: 'Senior' },
  { id: 11, title: 'Product Designer', department: 'Design', level: 'Mid' },
]

export const asha = {
  id: 7,
  full_name: 'Asha Rao',
  email: 'asha@example.com',
  salary_amount: 150000,
  currency_code: 'INR',
  pay_frequency: 'monthly',
  annual_salary: 1800000,
  status: 'on_leave',
  country: countries[0],
  job: jobs[0],
}

export const employeePage = (data = [asha], meta = {}) => ({
  data,
  meta: { page: 1, per_page: 25, total: data.length, total_pages: 1, ...meta },
})

export const lookupRoutes = {
  'GET /countries': { data: countries },
  'GET /jobs': { data: jobs },
}
