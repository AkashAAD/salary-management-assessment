# Builds extra employees on top of the `asha` fixture
# (India, Software Engineer, 150,000 INR a month = 1,800,000 a year).
module EmployeeHelpers
  def employee_attributes(overrides = {})
    @employee_sequence = @employee_sequence.to_i + 1

    {
      full_name: "Employee #{@employee_sequence}",
      email: "employee#{@employee_sequence}@example.com",
      country_id: countries(:india).id,
      job_id: jobs(:engineer).id,
      salary_amount: 1_200_000,
      currency_code: "INR",
      pay_frequency: "annual",
      status: "active"
    }.merge(overrides)
  end

  def create_employee(overrides = {})
    Employee.create!(employee_attributes(overrides))
  end
end
