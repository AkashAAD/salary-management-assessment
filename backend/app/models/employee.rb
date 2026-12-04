class Employee < ApplicationRecord
  belongs_to :country
  belongs_to :job

  PERIODS_PER_YEAR = { "weekly" => 52, "biweekly" => 26, "monthly" => 12, "annual" => 1 }.freeze

  # salary_amount is per pay period; this is the comparable yearly figure in SQL.
  ANNUAL_SALARY_SQL = [
    "employees.salary_amount * CASE employees.pay_frequency",
    *PERIODS_PER_YEAR.map { |frequency, periods| "WHEN '#{frequency}' THEN #{periods}" },
    "END"
  ].join(" ").freeze

  enum :pay_frequency,
       { weekly: "weekly", biweekly: "biweekly", monthly: "monthly", annual: "annual" },
       validate: true
  enum :status,
       { active: "active", on_leave: "on_leave", terminated: "terminated" },
       validate: true

  normalizes :email, with: ->(email) { email.strip.downcase }
  normalizes :currency_code, with: ->(code) { code.strip.upcase }

  validates :full_name, presence: true
  validates :email, presence: true, uniqueness: true,
                    format: { with: URI::MailTo::EMAIL_REGEXP, allow_blank: true }
  validates :salary_amount, presence: true,
                            numericality: { greater_than: 0, allow_blank: true }
  validates :currency_code, presence: true,
                            format: { with: /\A[A-Z]{3}\z/, allow_blank: true }

  def annual_salary
    periods = PERIODS_PER_YEAR[pay_frequency]
    salary_amount * periods if salary_amount && periods
  end
end
