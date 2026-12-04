require "rails_helper"

RSpec.describe "db/seeds.rb" do
  before do
    allow(ENV).to receive(:fetch).and_call_original
    allow(ENV).to receive(:fetch).with("EMPLOYEE_COUNT", 10_000).and_return("200")
  end

  def seed
    expect { load Rails.root.join("db/seeds.rb") }.to output(/Seeded:/).to_stdout
  end

  it "creates valid records and can be run twice" do
    # The fixtures already contain one employee, one country and one job.
    expect { seed }.to change(Employee, :count).by(200)
    expect(Country.count).to eq(5)
    expect(Job.count).to eq(24)
    expect(Employee.all).to all(be_valid)

    expect { seed }.not_to change { [ Country.count, Job.count, Employee.count ] }
  end
end
