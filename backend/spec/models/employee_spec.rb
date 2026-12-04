require "rails_helper"

RSpec.describe Employee, type: :model do
  subject(:employee) { employees(:asha) }

  it "is valid and associated with a country and job" do
    expect(employee).to be_valid
    expect(employee.country).to eq(countries(:india))
    expect(employee.job).to eq(jobs(:engineer))
  end

  it "requires all attributes" do
    blank = described_class.new(status: nil)

    expect(blank).not_to be_valid
    expect(blank.errors.attribute_names).to include(
      :full_name, :email, :country, :job, :salary_amount, :currency_code, :pay_frequency, :status
    )
  end

  it "has a unique email regardless of case" do
    duplicate = employee.dup
    duplicate.email = " ASHA@example.com "

    expect(duplicate).not_to be_valid
    expect(duplicate.errors).to be_of_kind(:email, :taken)
  end

  it "rejects a non-positive salary and unknown enum values" do
    employee.assign_attributes(salary_amount: 0, pay_frequency: "hourly", status: "unknown")

    expect(employee).not_to be_valid
    expect(employee.errors.attribute_names).to contain_exactly(:pay_frequency, :salary_amount, :status)
  end

  it "prevents destroying a country or job that has employees" do
    expect(countries(:india).destroy).to be(false)
    expect(jobs(:engineer).destroy).to be(false)
  end
end
