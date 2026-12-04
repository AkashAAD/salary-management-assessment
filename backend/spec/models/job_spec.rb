require "rails_helper"

RSpec.describe Job, type: :model do
  subject(:job) { jobs(:engineer) }

  it "is valid with a title, department and level" do
    expect(job).to be_valid
  end

  it "requires a title, department and level" do
    blank = described_class.new

    expect(blank).not_to be_valid
    expect(blank.errors.attribute_names).to contain_exactly(:title, :department, :level)
  end

  it "has many employees" do
    expect(job.employees).to contain_exactly(employees(:asha))
  end

  it "can be destroyed when it has no employees" do
    unused = described_class.create!(title: "Recruiter", department: "Human Resources", level: "Mid")

    expect(unused.destroy).to be_truthy
  end
end
