require "rails_helper"

RSpec.describe EmployeeSearch do
  let(:asha) { employees(:asha) }
  let(:usa) { Country.create!(name: "United States", iso_code: "US") }
  let(:designer) { Job.create!(title: "Product Designer", department: "Design", level: "Mid") }
  let!(:zed) do
    create_employee(full_name: "Zed_Young", email: "zed@example.com", country_id: usa.id, job_id: designer.id,
                    salary_amount: 100, currency_code: "USD", status: "on_leave")
  end

  def search(params = {})
    described_class.new(ActionController::Parameters.new(params)).results.to_a
  end

  it "returns everyone by name by default" do
    expect(search).to eq([ asha, zed ])
  end

  it "searches name and email, ignoring case and surrounding spaces" do
    expect(search(q: "  ASHA ")).to eq([ asha ])
    expect(search(q: "zed@")).to eq([ zed ])
  end

  it "treats LIKE wildcards literally" do
    expect(search(q: "_")).to eq([ zed ])
    expect(search(q: "%")).to be_empty
  end

  it "filters by country, job, status and department" do
    expect(search(country_id: usa.id)).to eq([ zed ])
    expect(search(job_id: designer.id)).to eq([ zed ])
    expect(search(status: "active")).to eq([ asha ])
    expect(search(department: "Design")).to eq([ zed ])
  end

  it "combines filters" do
    expect(search(country_id: usa.id, status: "active")).to be_empty
  end

  it "sorts by name and annual salary" do
    expect(search(sort: "full_name", direction: "desc")).to eq([ zed, asha ])
    expect(search(sort: "annual_salary")).to eq([ zed, asha ])
  end

  it "sorts by creation time" do
    asha.update_columns(created_at: Time.utc(2026, 1, 1))
    zed.update_columns(created_at: Time.utc(2026, 1, 2))

    expect(search(sort: "created_at", direction: "desc")).to eq([ zed, asha ])
  end

  it "ignores unknown sort values" do
    expect(search(sort: "salary_amount; --", direction: "up")).to eq([ asha, zed ])
  end
end
