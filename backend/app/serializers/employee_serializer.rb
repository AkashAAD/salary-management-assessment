class EmployeeSerializer
  def initialize(employee)
    @employee = employee
  end

  def as_json(*)
    {
      id: @employee.id,
      full_name: @employee.full_name,
      email: @employee.email,
      salary_amount: @employee.salary_amount.to_f,
      currency_code: @employee.currency_code,
      pay_frequency: @employee.pay_frequency,
      annual_salary: @employee.annual_salary.to_f,
      status: @employee.status,
      country: @employee.country.as_json(only: %i[id name iso_code]),
      job: @employee.job.as_json(only: %i[id title department level]),
      created_at: @employee.created_at,
      updated_at: @employee.updated_at
    }
  end
end
