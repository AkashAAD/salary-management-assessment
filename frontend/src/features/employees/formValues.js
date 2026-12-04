const EMPTY_VALUES = {
  full_name: '',
  email: '',
  country_id: '',
  job_id: '',
  salary_amount: '',
  currency_code: '',
  pay_frequency: 'monthly',
  status: 'active',
}

export function toFormValues(employee) {
  if (!employee) return EMPTY_VALUES

  return {
    full_name: employee.full_name,
    email: employee.email,
    country_id: String(employee.country.id),
    job_id: String(employee.job.id),
    salary_amount: String(employee.salary_amount),
    currency_code: employee.currency_code,
    pay_frequency: employee.pay_frequency,
    status: employee.status,
  }
}

// The API reports association errors under the association name.
const API_FIELD_NAMES = { country: 'country_id', job: 'job_id' }

/** { country: ['must exist'] } -> [['country_id', 'Must exist']] */
export function toFormErrors(fieldErrors) {
  return Object.entries(fieldErrors).map(([field, messages]) => {
    const message = messages.join(', ')

    return [API_FIELD_NAMES[field] ?? field, message.charAt(0).toUpperCase() + message.slice(1)]
  })
}
