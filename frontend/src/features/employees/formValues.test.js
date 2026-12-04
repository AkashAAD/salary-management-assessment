import { describe, expect, it } from 'vitest'
import { asha } from '@/test/fixtures'
import { toFormErrors, toFormValues } from './formValues'

describe('toFormValues', () => {
  it('starts a new employee as active and paid monthly', () => {
    expect(toFormValues(null)).toMatchObject({
      full_name: '',
      status: 'active',
      pay_frequency: 'monthly',
    })
  })

  it('flattens an existing employee into input strings', () => {
    expect(toFormValues(asha)).toMatchObject({
      country_id: '1',
      job_id: '10',
      salary_amount: '150000',
    })
  })
})

describe('toFormErrors', () => {
  it('maps association errors to their inputs', () => {
    expect(toFormErrors({ country: ['must exist'], email: ['is taken', 'is invalid'] })).toEqual([
      ['country_id', 'Must exist'],
      ['email', 'Is taken, is invalid'],
    ])
  })
})
