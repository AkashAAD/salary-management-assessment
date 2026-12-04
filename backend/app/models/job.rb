class Job < ApplicationRecord
  has_many :employees, dependent: :restrict_with_error

  validates :title, :department, :level, presence: true
end
