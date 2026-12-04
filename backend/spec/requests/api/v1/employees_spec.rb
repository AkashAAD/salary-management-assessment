require "rails_helper"

RSpec.describe "Employees API", type: :request do
  let(:employee) { employees(:asha) }
  let(:attributes) { employee_attributes(full_name: "Ravi Kumar", currency_code: "inr") }
  let(:body) { response.parsed_body }

  def create_via_api(payload)
    post "/api/v1/employees", params: { employee: payload }, as: :json
  end

  describe "GET /api/v1/employees" do
    before { create_employee(full_name: "Ravi Kumar") }

    it "returns a page of employees with pagination details" do
      get "/api/v1/employees", params: { per_page: 1, page: 2 }

      expect(response).to have_http_status(:ok)
      expect(body["data"].pluck("full_name")).to eq([ "Ravi Kumar" ])
      expect(body["meta"]).to eq("page" => 2, "per_page" => 1, "total" => 2, "total_pages" => 2)
    end

    it "applies search parameters" do
      get "/api/v1/employees", params: { q: "ravi" }

      expect(body["data"].pluck("full_name")).to eq([ "Ravi Kumar" ])
      expect(body["meta"]).to include("total" => 1)
    end

    it "uses default pagination for nonsense values" do
      get "/api/v1/employees", params: { page: "abc", per_page: "-5" }

      expect(body["meta"]).to include("page" => 1, "per_page" => 25)
    end

    it "caps per_page at 100" do
      get "/api/v1/employees", params: { per_page: 1_000 }

      expect(body["meta"]).to include("per_page" => 100)
    end
  end

  describe "GET /api/v1/employees/:id" do
    it "returns the employee" do
      get "/api/v1/employees/#{employee.id}"

      expect(response).to have_http_status(:ok)
      expect(body["data"]).to include("id" => employee.id, "full_name" => "Asha Rao")
    end

    it "returns 404 for a missing employee" do
      get "/api/v1/employees/0"

      expect(response).to have_http_status(:not_found)
      expect(body).to eq("error" => "Employee not found")
    end
  end

  describe "POST /api/v1/employees" do
    it "creates an employee" do
      expect { create_via_api(attributes) }.to change(Employee, :count).by(1)

      expect(response).to have_http_status(:created)
      expect(body["data"]).to include("full_name" => "Ravi Kumar", "currency_code" => "INR")
    end

    it "returns field errors for invalid data" do
      create_via_api(attributes.merge(full_name: "", email: employee.email))

      expect(response).to have_http_status(:unprocessable_content)
      expect(body["errors"].keys).to contain_exactly("full_name", "email")
    end

    it "returns 400 without an employee payload" do
      post "/api/v1/employees", params: {}, as: :json

      expect(response).to have_http_status(:bad_request)
    end

    it "ignores attributes that are not permitted" do
      create_via_api(attributes.merge(id: 999_999))

      expect(body.dig("data", "id")).not_to eq(999_999)
    end

    it "returns 409 when the database rejects a concurrent duplicate" do
      record = Employee.new
      allow(Employee).to receive(:new).and_return(record)
      allow(record).to receive(:save).and_raise(ActiveRecord::RecordNotUnique)

      create_via_api(attributes)

      expect(response).to have_http_status(:conflict)
      expect(body).to eq("error" => "Record already exists")
    end
  end

  describe "PATCH /api/v1/employees/:id" do
    def update_salary(amount)
      patch "/api/v1/employees/#{employee.id}", params: { employee: { salary_amount: amount } }, as: :json
    end

    it "updates the employee" do
      update_salary(175_000)

      expect(response).to have_http_status(:ok)
      expect(employee.reload.salary_amount).to eq(175_000)
    end

    it "rejects invalid changes" do
      update_salary(-1)

      expect(response).to have_http_status(:unprocessable_content)
      expect(employee.reload.salary_amount).to eq(150_000)
    end
  end

  describe "DELETE /api/v1/employees/:id" do
    it "deletes the employee" do
      expect { delete "/api/v1/employees/#{employee.id}" }.to change(Employee, :count).by(-1)

      expect(response).to have_http_status(:no_content)
    end
  end
end
