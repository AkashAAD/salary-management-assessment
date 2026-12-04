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

  it "normalizes email and currency code" do
    employee.assign_attributes(email: "  New@Example.COM ", currency_code: " usd ")

    expect(employee).to have_attributes(email: "new@example.com", currency_code: "USD")
  end

  it "rejects a malformed email and currency code" do
    employee.assign_attributes(email: "not-an-email", currency_code: "RUPEE")

    expect(employee).not_to be_valid
    expect(employee.errors.attribute_names).to contain_exactly(:email, :currency_code)
  end

  it "defaults to active" do
    expect(described_class.new).to be_active
  end

  describe "#annual_salary" do
    { "weekly" => 52_000, "biweekly" => 26_000, "monthly" => 12_000, "annual" => 1_000 }.each do |frequency, expected|
      it "annualizes #{frequency} pay, matching the SQL expression" do
        employee.update!(salary_amount: 1_000, pay_frequency: frequency)
        from_sql = described_class.where(id: employee.id).pick(Arel.sql(described_class::ANNUAL_SALARY_SQL))

        expect(employee.annual_salary).to eq(expected)
        expect(from_sql).to eq(expected)
      end
    end

    it "is nil without a salary or a known pay frequency" do
      expect(described_class.new(pay_frequency: "monthly").annual_salary).to be_nil
      expect(described_class.new(salary_amount: 10).annual_salary).to be_nil
    end
  end
end
