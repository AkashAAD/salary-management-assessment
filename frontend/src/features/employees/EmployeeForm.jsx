import { useForm } from 'react-hook-form'
import { ErrorAlert } from '@/components/ErrorAlert'
import { SelectField } from '@/components/SelectField'
import { TextField } from '@/components/TextField'
import { Button } from '@/components/ui/button'
import { PAY_FREQUENCY_OPTIONS, STATUS_OPTIONS, toCountryOptions, toJobOptions } from './constants'
import { toFormErrors, toFormValues } from './formValues'

const required = 'This field is required'

// Mirrors the model validations for quick feedback; the API stays the authority.
const RULES = {
  full_name: { validate: (value) => value.trim() !== '' || required },
  email: {
    required,
    pattern: { value: /^[^@\s]+@[^@\s]+$/, message: 'Enter a valid email address' },
  },
  country_id: { required },
  job_id: { required },
  salary_amount: {
    required,
    validate: (value) => Number(value) > 0 || 'Salary must be greater than 0',
  },
  currency_code: {
    required,
    pattern: { value: /^[A-Za-z]{3}$/, message: 'Use a 3-letter code, such as USD' },
  },
}

export function EmployeeForm({ employee, countries, jobs, submitLabel, onSubmit, onCancel }) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: toFormValues(employee) })

  const field = (name) => ({ ...register(name, RULES[name]), error: errors[name]?.message })

  async function submit(values) {
    try {
      await onSubmit(values)
    } catch (error) {
      const fieldErrors = toFormErrors(error.fieldErrors ?? {})

      fieldErrors.forEach(([name, message]) => setError(name, { message }))
      if (fieldErrors.length === 0) setError('root', { message: error.message })
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit(submit)} className="space-y-4">
      {errors.root && <ErrorAlert error={errors.root} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Full name" {...field('full_name')} />
        <TextField label="Email" type="email" {...field('email')} />
        <SelectField
          label="Job title"
          placeholder="Select a job"
          options={toJobOptions(jobs)}
          {...field('job_id')}
        />
        <SelectField
          label="Country"
          placeholder="Select a country"
          options={toCountryOptions(countries)}
          {...field('country_id')}
        />
        <TextField
          label="Salary per pay period"
          type="number"
          step="0.01"
          {...field('salary_amount')}
        />
        <TextField label="Currency code" maxLength={3} {...field('currency_code')} />
        <SelectField
          label="Pay frequency"
          options={PAY_FREQUENCY_OPTIONS}
          {...field('pay_frequency')}
        />
        <SelectField label="Status" options={STATUS_OPTIONS} {...field('status')} />
      </div>
      <div className="flex gap-2">
        <Button type="submit" disabled={isSubmitting}>
          {submitLabel}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
