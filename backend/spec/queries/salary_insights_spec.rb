require "rails_helper"

RSpec.describe SalaryInsights do
  let(:india) { countries(:india) }

  def hire(amount, currency: "INR", status: "active", country: india)
    Employee.create!(full_name: "Test", email: "#{SecureRandom.hex(4)}@example.com", country: country,
                     job: jobs(:engineer), salary_amount: amount, currency_code: currency,
                     pay_frequency: "annual", status: status)
  end

  # The fixture employee earns 1,800,000 INR a year.
  describe "#summary" do
    it "uses the only value as median for one employee" do
      expect(described_class.new(india).summary).to eq([ {
        currency_code: "INR", headcount: 1, min: 1_800_000.0, max: 1_800_000.0,
        average: 1_800_000.0, total: 1_800_000.0, median: 1_800_000.0
      } ])
    end

    it "averages the two middle values for an even headcount" do
      hire(1_000_000)
      hire(2_000_000)
      hire(9_000_000)

      expect(described_class.new(india).summary.first[:median]).to eq(1_900_000.0)
    end

    it "takes the middle value for an odd headcount" do
      hire(1_000_000)
      hire(9_000_000)

      expect(described_class.new(india).summary.first[:median]).to eq(1_800_000.0)
    end

    it "computes each currency's median separately" do
      hire(100, currency: "USD")
      hire(300, currency: "USD")

      expect(described_class.new(india).summary.pluck(:currency_code, :median))
        .to eq([ [ "INR", 1_800_000.0 ], [ "USD", 200.0 ] ])
    end

    it "is empty for a country with no current employees" do
      empty = Country.create!(name: "Japan", iso_code: "JP")
      hire(100, status: "terminated", country: empty)

      expect(described_class.new(empty).summary).to eq([])
    end

    it "limits figures to a job title" do
      expect(described_class.new(india, job_title: "Software Engineer").summary.first[:headcount]).to eq(1)
      expect(described_class.new(india, job_title: "Astronaut").summary).to eq([])
    end
  end

  describe "#breakdown" do
    described_class::GROUPS.each_key do |group_by|
      it "groups by #{group_by}" do
        expected_name = jobs(:engineer).public_send(group_by == "job_title" ? :title : group_by)

        expect(described_class.new(india).breakdown(group_by))
          .to contain_exactly(include(name: expected_name, currency_code: "INR", headcount: 1))
      end
    end

    it "raises for an unknown grouping" do
      expect { described_class.new(india).breakdown("email") }.to raise_error(KeyError)
    end
  end

  describe ".overview" do
    it "lists countries by name with per-currency payroll" do
      australia = Country.create!(name: "Australia", iso_code: "AU")
      hire(100, currency: "AUD", country: australia)
      hire(200, currency: "USD", country: australia)
      hire(500, status: "terminated")

      overview = described_class.overview

      expect(overview[:headcount_by_status]).to eq("active" => 3, "terminated" => 1)
      expect(overview[:countries].pluck(:name, :headcount)).to eq([ [ "Australia", 2 ], [ "India", 1 ] ])
      expect(overview[:countries].first[:salaries].pluck(:currency_code, :total))
        .to eq([ [ "AUD", 100.0 ], [ "USD", 200.0 ] ])
    end
  end
end
