require "rails_helper"

RSpec.describe "Jobs API", type: :request do
  it "lists jobs by department and title" do
    Job.create!(title: "Product Designer", department: "Design", level: "Mid")

    get "/api/v1/jobs"

    expect(response).to have_http_status(:ok)
    expect(response.parsed_body["data"].pluck("department")).to eq(%w[Design Engineering])
    expect(response.parsed_body["data"].first.keys).to contain_exactly("id", "title", "department", "level")
  end
end
