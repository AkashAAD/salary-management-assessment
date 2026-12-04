require "test_helper"

class Api::V1::TestControllerTest < ActionDispatch::IntegrationTest
  test "returns the test payload" do
    get "/api/v1/test"

    assert_response :success
    assert_equal({ "status" => "ok", "message" => "Hello from Rails API" }, response.parsed_body)
  end
end
