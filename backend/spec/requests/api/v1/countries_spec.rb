require "rails_helper"

RSpec.describe "Countries API", type: :request do
  it "lists countries by name" do
    Country.create!(name: "Australia", iso_code: "AU")

    get "/api/v1/countries"

    expect(response).to have_http_status(:ok)
    expect(response.parsed_body["data"].pluck("name")).to eq(%w[Australia India])
    expect(response.parsed_body["data"].first.keys).to contain_exactly("id", "name", "iso_code")
  end
end
