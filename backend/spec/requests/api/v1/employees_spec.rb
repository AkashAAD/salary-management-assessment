require "rails_helper"

RSpec.describe "Employees API", type: :request do
  let(:employee) { employees(:asha) }
  let(:attributes) do
    {
      full_name: "Ravi Kumar", email: "ravi@example.com", country_id: countries(:india).id,
      job_id: jobs(:engineer).id, salary_amount: 200_000, currency_code: "inr", pay_frequency: "monthly"
    }
  end

  def create_employee(overrides = {})
    Employee.create!(attributes.merge(overrides))
  end

  def names
    response.parsed_body["data"].pluck("full_name")
  end

  describe "GET /api/v1/employees" do
    before { create_employee }

    it "paginates the list" do
      get "/api/v1/employees", params: { per_page: 1, page: 2 }

      expect(response).to have_http_status(:ok)
      expect(names).to eq([ "Ravi Kumar" ])
      expect(response.parsed_body["meta"]).to eq("page" => 2, "per_page" => 1, "total" => 2, "total_pages" => 2)
    end

    it "searches by name or email, treating wildcards literally" do
      get "/api/v1/employees", params: { q: "ravi@" }
      expect(names).to eq([ "Ravi Kumar" ])

      get "/api/v1/employees", params: { q: "%" }
      expect(names).to be_empty
    end

    it "filters and sorts by annual salary" do
      create_employee(full_name: "Weekly Earner", email: "w@example.com", salary_amount: 50_000, pay_frequency: "weekly")

      get "/api/v1/employees", params: { country_id: countries(:india).id, sort: "annual_salary", direction: "desc" }

      expect(names).to eq([ "Weekly Earner", "Ravi Kumar", "Asha Rao" ])
    end

    it "ignores unknown sort values" do
      get "/api/v1/employees", params: { sort: "id; DROP TABLE employees", direction: "sideways" }

      expect(names).to eq([ "Asha Rao", "Ravi Kumar" ])
    end
  end

  describe "GET /api/v1/employees/:id" do
    it "returns the employee with country, job and annual salary" do
      get "/api/v1/employees/#{employee.id}"

      expect(response.parsed_body["data"]).to include(
        "full_name" => "Asha Rao",
        "annual_salary" => 1_800_000.0,
        "country" => include("name" => "India"),
        "job" => include("title" => "Software Engineer")
      )
    end

    it "returns 404 for a missing employee" do
      get "/api/v1/employees/0"

      expect(response).to have_http_status(:not_found)
      expect(response.parsed_body).to eq("error" => "Employee not found")
    end
  end

  describe "POST /api/v1/employees" do
    it "creates an employee" do
      expect { post "/api/v1/employees", params: { employee: attributes }, as: :json }.to change(Employee, :count).by(1)

      expect(response).to have_http_status(:created)
      expect(response.parsed_body["data"]).to include("currency_code" => "INR", "status" => "active")
    end

    it "returns field errors for invalid data" do
      post "/api/v1/employees", params: { employee: attributes.merge(full_name: "", pay_frequency: "hourly") }, as: :json

      expect(response).to have_http_status(:unprocessable_content)
      expect(response.parsed_body["errors"].keys).to contain_exactly("full_name", "pay_frequency")
    end

    it "returns 400 without an employee payload" do
      post "/api/v1/employees", params: {}, as: :json

      expect(response).to have_http_status(:bad_request)
    end
  end

  describe "PATCH /api/v1/employees/:id" do
    it "updates the employee" do
      patch "/api/v1/employees/#{employee.id}", params: { employee: { salary_amount: 175_000 } }, as: :json

      expect(response).to have_http_status(:ok)
      expect(employee.reload.salary_amount).to eq(175_000)
    end

    it "rejects invalid changes" do
      patch "/api/v1/employees/#{employee.id}", params: { employee: { salary_amount: -1 } }, as: :json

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
