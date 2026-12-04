# Idempotent seed data: safe to run repeatedly with `bin/rails db:seed`.
# Set EMPLOYEE_COUNT to change the number of employees (default 10,000).

# Fixed seed so every run generates the same employees.
random = Random.new(42)
employee_count = Integer(ENV.fetch("EMPLOYEE_COUNT", 10_000))

# rate converts a USD base salary into a rough local amount (not a live exchange rate).
country_data = [
  { name: "India", iso_code: "IN", currency_code: "INR", rate: 30 },
  { name: "United States", iso_code: "US", currency_code: "USD", rate: 1 },
  { name: "United Kingdom", iso_code: "GB", currency_code: "GBP", rate: 0.65 },
  { name: "Germany", iso_code: "DE", currency_code: "EUR", rate: 0.75 },
  { name: "Canada", iso_code: "CA", currency_code: "CAD", rate: 1.1 }
]

job_titles = {
  "Engineering" => [ "Software Engineer", "QA Engineer" ],
  "Product" => [ "Product Manager" ],
  "Design" => [ "Product Designer" ],
  "Human Resources" => [ "HR Specialist" ],
  "Finance" => [ "Financial Analyst" ]
}

# Annual base salary in USD for each level.
level_salaries = { "Junior" => 60_000, "Mid" => 85_000, "Senior" => 120_000, "Lead" => 150_000 }

periods_per_year = { "weekly" => 52, "biweekly" => 26, "monthly" => 12, "annual" => 1 }

first_names = %w[Aarav Priya Rohan Ananya James Olivia Noah Emma Liam Sophia Lukas Mia]
last_names = %w[Sharma Patel Iyer Smith Johnson Brown Taylor Wilson Muller Schmidt Martin Roy]

ActiveRecord::Base.transaction do
  countries = country_data.map do |data|
    country = Country.find_or_create_by!(iso_code: data[:iso_code]) { |c| c.name = data[:name] }
    [ country, data ]
  end

  jobs = job_titles.flat_map do |department, titles|
    titles.product(level_salaries.keys).map do |title, level|
      Job.find_or_create_by!(title: title, department: department, level: level)
    end
  end

  employees = Array.new(employee_count) do |index|
    first_name = first_names.sample(random: random)
    last_name = last_names.sample(random: random)
    country, data = countries.sample(random: random)
    job = jobs.sample(random: random)
    pay_frequency = periods_per_year.keys.sample(random: random)
    annual_salary = level_salaries.fetch(job.level) * data[:rate] * random.rand(0.9..1.1)
    status_roll = random.rand(100)

    {
      full_name: "#{first_name} #{last_name}",
      email: "#{first_name}.#{last_name}.#{index + 1}@example.com".downcase,
      country_id: country.id,
      job_id: job.id,
      # salary_amount is the amount paid per pay period.
      salary_amount: (annual_salary / periods_per_year.fetch(pay_frequency)).round(2),
      currency_code: data[:currency_code],
      pay_frequency: pay_frequency,
      status: case status_roll
              when 0...90 then "active"
              when 90...95 then "on_leave"
              else "terminated"
              end
    }
  end

  # Batched inserts keep large seeds fast. They skip model validations, so the
  # data above must already be valid. Existing emails are left untouched.
  employees.each_slice(1_000) do |batch|
    Employee.insert_all(batch, unique_by: :email)
  end
end

puts "Seeded: #{Country.count} countries, #{Job.count} jobs, #{Employee.count} employees"
