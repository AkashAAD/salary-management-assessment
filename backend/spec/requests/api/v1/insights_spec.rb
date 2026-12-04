require "rails_helper"

# HTTP contract only; the calculations are covered in spec/queries/salary_insights_spec.rb.
RSpec.describe "Insights API", type: :request do
  let(:india) { countries(:india) }
  let(:data) { response.parsed_body["data"] }

  it "returns salary figures for a country and job title" do
    get "/api/v1/insights/countries/#{india.id}/salaries", params: { job_title: "Software Engineer" }

    expect(response).to have_http_status(:ok)
    expect(data).to include("job_title" => "Software Engineer", "country" => include("name" => "India"))
    expect(data["salaries"]).to contain_exactly(include("currency_code" => "INR", "average" => 1_800_000.0))
  end

  it "breaks a country down by job title by default" do
    get "/api/v1/insights/countries/#{india.id}/breakdown"

    expect(data["group_by"]).to eq("job_title")
    expect(data["groups"].pluck("name")).to eq([ "Software Engineer" ])
  end

  it "rejects an unknown grouping" do
    get "/api/v1/insights/countries/#{india.id}/breakdown", params: { group_by: "email" }

    expect(response).to have_http_status(:bad_request)
  end

  it "returns an overview across countries" do
    get "/api/v1/insights/overview"

    expect(data["countries"]).to contain_exactly(include("name" => "India", "headcount" => 1))
  end

  it "returns 404 for an unknown country" do
    get "/api/v1/insights/countries/0/salaries"

    expect(response).to have_http_status(:not_found)
  end
end
