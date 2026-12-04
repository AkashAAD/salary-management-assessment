require "rails_helper"

RSpec.describe EmployeeSearch do
  let(:asha) { employees(:asha) }
  let(:usa) { Country.create!(name: "United States", iso_code: "US") }
  let(:designer) { Job.create!(title: "Product Designer", department: "Design", level: "Mid") }
  let!(:zed) do
    Employee.create!(full_name: "Zed_Young", email: "zed@example.com", country: usa, job: designer,
                     salary_amount: 100, currency_code: "USD", pay_frequency: "annual", status: "on_leave",
                     created_at: 1.day.from_now)
  end

  def results(params = {})
    described_class.new(ActionController::Parameters.new(params)).results.to_a
  end

  it "returns everyone by name when there are no parameters" do
    expect(results).to eq([ asha, zed ])
  end

  it "searches name and email, ignoring case and surrounding spaces" do
    expect(results(q: "  ASHA ")).to eq([ asha ])
    expect(results(q: "zed@")).to eq([ zed ])
  end

  it "treats LIKE wildcards literally" do
    expect(results(q: "_")).to eq([ zed ])
    expect(results(q: "%")).to be_empty
  end

  it "filters by country, job, status and department" do
    expect(results(country_id: usa.id)).to eq([ zed ])
    expect(results(job_id: designer.id)).to eq([ zed ])
    expect(results(status: "active")).to eq([ asha ])
    expect(results(department: "Design")).to eq([ zed ])
  end

  it "combines filters" do
    expect(results(country_id: usa.id, status: "active")).to be_empty
  end

  it "sorts by the allowed columns in both directions" do
    expect(results(sort: "full_name", direction: "desc")).to eq([ zed, asha ])
    expect(results(sort: "annual_salary")).to eq([ zed, asha ])
    expect(results(sort: "created_at", direction: "desc")).to eq([ zed, asha ])
  end

  it "falls back to name ascending for unknown sort values" do
    expect(results(sort: "salary_amount; --", direction: "up")).to eq([ asha, zed ])
  end
end
