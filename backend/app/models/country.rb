class Country < ApplicationRecord
  has_many :employees, dependent: :restrict_with_error

  normalizes :iso_code, with: ->(code) { code.strip.upcase }

  validates :name, presence: true, uniqueness: true
  validates :iso_code, presence: true, uniqueness: true,
                       format: { with: /\A[A-Z]{2}\z/, allow_blank: true }
end
