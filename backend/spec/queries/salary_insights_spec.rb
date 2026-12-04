require "rails_helper"

# The `asha` fixture earns 1,800,000 INR a year; employees created here are paid annually.
RSpec.describe SalaryInsights do
  let(:india) { countries(:india) }
  let(:insights) { described_class.new(india) }

  def hire(salary_amount, **overrides)
    create_employee(salary_amount: salary_amount, **overrides)
  end

  describe "#summary" do
    it "reports headcount, min, max, average, median and total" do
      hire(1_000_000)
      hire(5_000_000)

      expect(insights.summary).to eq([ {
        currency_code: "INR", headcount: 3, min: 1_000_000.0, max: 5_000_000.0,
        average: 2_600_000.0, total: 7_800_000.0, median: 1_800_000.0
      } ])
    end

    it "averages the two middle salaries for an even headcount" do
      [ 1_000_000, 2_000_000, 9_000_000 ].each { |amount| hire(amount) }

      expect(insights.summary.first[:median]).to eq(1_900_000.0)
    end

    it "keeps each currency separate" do
      hire(100, currency_code: "USD")
      hire(300, currency_code: "USD")

      expect(insights.summary.pluck(:currency_code, :headcount, :median))
        .to eq([ [ "INR", 1, 1_800_000.0 ], [ "USD", 2, 200.0 ] ])
    end

    it "excludes terminated employees" do
      hire(9_000_000, status: "terminated")

      expect(insights.summary.first).to include(headcount: 1, max: 1_800_000.0)
    end

    it "limits figures to a job title" do
      designer = Job.create!(title: "Product Designer", department: "Design", level: "Mid")
      hire(500, job_id: designer.id)

      expect(described_class.new(india, job_title: "Product Designer").summary.first)
        .to include(headcount: 1, average: 500.0)
    end

    it "is empty when nobody matches" do
      expect(described_class.new(india, job_title: "Astronaut").summary).to eq([])
    end
  end

  describe "#breakdown" do
    { "job_title" => "Software Engineer", "department" => "Engineering", "level" => "Senior" }.each do |group_by, name|
      it "groups by #{group_by}" do
        expect(insights.breakdown(group_by))
          .to contain_exactly(include(name: name, currency_code: "INR", headcount: 1))
      end
    end

    it "raises for an unknown grouping" do
      expect { insights.breakdown("email") }.to raise_error(KeyError)
    end
  end

  describe ".overview" do
    it "counts every status and lists countries by name with payroll per currency" do
      australia = Country.create!(name: "Australia", iso_code: "AU")
      hire(100, currency_code: "AUD", country_id: australia.id)
      hire(200, currency_code: "USD", country_id: australia.id)
      hire(500, status: "terminated")

      overview = described_class.overview

      expect(overview[:headcount_by_status]).to eq("active" => 3, "terminated" => 1)
      expect(overview[:countries].pluck(:name, :headcount)).to eq([ [ "Australia", 2 ], [ "India", 1 ] ])
      expect(overview[:countries].first[:salaries].pluck(:currency_code, :total))
        .to eq([ [ "AUD", 100.0 ], [ "USD", 200.0 ] ])
    end
  end
end
