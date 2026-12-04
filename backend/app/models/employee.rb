class Employee < ApplicationRecord
  belongs_to :country
  belongs_to :job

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
end
