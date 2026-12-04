require "rails_helper"

RSpec.describe "Test API", type: :request do
  describe "GET /api/v1/test" do
    it "returns the test payload" do
      get "/api/v1/test"

      expect(response).to have_http_status(:ok)
      expect(response.parsed_body).to eq("status" => "ok", "message" => "Hello from Rails API")
    end
  end
end
