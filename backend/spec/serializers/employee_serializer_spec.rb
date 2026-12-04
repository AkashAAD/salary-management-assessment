require "rails_helper"

RSpec.describe EmployeeSerializer do
  let(:employee) { employees(:asha) }
  let(:json) { described_class.new(employee).as_json }

  it "exposes exactly the public fields" do
    expect(json.keys).to contain_exactly(
      :id, :full_name, :email, :salary_amount, :currency_code, :pay_frequency,
      :annual_salary, :status, :country, :job, :created_at, :updated_at
    )
  end

  it "returns money as numbers" do
    expect(json).to include(salary_amount: 150_000.0, annual_salary: 1_800_000.0)
    expect(json.values_at(:salary_amount, :annual_salary)).to all(be_a(Float))
  end

  it "nests country and job without timestamps" do
    expect(json[:country]).to eq("id" => employee.country_id, "name" => "India", "iso_code" => "IN")
    expect(json[:job]).to eq(
      "id" => employee.job_id, "title" => "Software Engineer", "department" => "Engineering", "level" => "Senior"
    )
  end
end
