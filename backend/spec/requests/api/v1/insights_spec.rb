require "rails_helper"

RSpec.describe "Insights API", type: :request do
  let(:india) { countries(:india) }
  let(:designer) { Job.create!(title: "Product Designer", department: "Design", level: "Mid") }

  # With the fixture (150,000 monthly = 1,800,000 a year), current INR annual
  # salaries are 1,200,000, 1,800,000 and 2,600,000.
  before do
    hire("one@example.com", 1_200_000, "annual")
    hire("two@example.com", 100_000, "biweekly", job: designer, status: "on_leave")
    hire("gone@example.com", 9_000_000, "annual", status: "terminated")
  end

  def hire(email, amount, frequency, job: jobs(:engineer), status: "active")
    Employee.create!(full_name: email, email: email, country: india, job: job, status: status,
                     salary_amount: amount, currency_code: "INR", pay_frequency: frequency)
  end

  def data
    response.parsed_body["data"]
  end

  it "summarizes annual salaries in a country, excluding terminated employees" do
    get "/api/v1/insights/countries/#{india.id}/salaries"

    expect(data["salaries"]).to eq([ {
      "currency_code" => "INR", "headcount" => 3, "min" => 1_200_000.0, "max" => 2_600_000.0,
      "average" => 1_866_666.67, "median" => 1_800_000.0, "total" => 5_600_000.0
    } ])
  end

  it "averages a job title within a country" do
    get "/api/v1/insights/countries/#{india.id}/salaries", params: { job_title: "Software Engineer" }

    expect(data["salaries"].first).to include("headcount" => 2, "average" => 1_500_000.0, "median" => 1_500_000.0)
  end

  it "keeps currencies separate" do
    Employee.find_by!(email: "one@example.com").update!(currency_code: "USD")

    get "/api/v1/insights/countries/#{india.id}/salaries"

    expect(data["salaries"].pluck("currency_code", "headcount")).to eq([ [ "INR", 2 ], [ "USD", 1 ] ])
  end

  it "returns no figures for an unknown job title" do
    get "/api/v1/insights/countries/#{india.id}/salaries", params: { job_title: "Astronaut" }

    expect(data["salaries"]).to eq([])
  end

  it "breaks a country down by department" do
    get "/api/v1/insights/countries/#{india.id}/breakdown", params: { group_by: "department" }

    expect(data["groups"].pluck("name", "headcount", "average")).to eq(
      [ [ "Design", 1, 2_600_000.0 ], [ "Engineering", 2, 1_500_000.0 ] ]
    )
  end

  it "rejects an unknown grouping" do
    get "/api/v1/insights/countries/#{india.id}/breakdown", params: { group_by: "email" }

    expect(response).to have_http_status(:bad_request)
  end

  it "returns an overview across countries" do
    get "/api/v1/insights/overview"

    expect(data["headcount_by_status"]).to eq("active" => 2, "on_leave" => 1, "terminated" => 1)
    expect(data["countries"].first).to include("name" => "India", "headcount" => 3)
  end

  it "returns 404 for an unknown country" do
    get "/api/v1/insights/countries/0/salaries"

    expect(response).to have_http_status(:not_found)
  end
end
