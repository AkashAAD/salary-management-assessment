require "rails_helper"

RSpec.describe Job, type: :model do
  it "requires a title, department and level" do
    blank = described_class.new

    expect(blank).not_to be_valid
    expect(blank.errors.attribute_names).to contain_exactly(:title, :department, :level)
  end

  it "cannot be destroyed while it has employees" do
    expect(jobs(:engineer).destroy).to be(false)
  end
end
