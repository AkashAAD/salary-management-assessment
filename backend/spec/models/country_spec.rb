require "rails_helper"

RSpec.describe Country, type: :model do
  subject(:country) { countries(:india) }

  it "requires a name and ISO code" do
    blank = described_class.new

    expect(blank).not_to be_valid
    expect(blank.errors.attribute_names).to contain_exactly(:name, :iso_code)
  end

  it "requires a unique name and ISO code" do
    duplicate = country.dup

    expect(duplicate).not_to be_valid
    expect(duplicate.errors).to be_of_kind(:name, :taken)
    expect(duplicate.errors).to be_of_kind(:iso_code, :taken)
  end

  it "normalizes the ISO code" do
    expect(described_class.new(iso_code: " us ").iso_code).to eq("US")
  end

  it "rejects an ISO code that is not two letters" do
    %w[I IND 12].each do |code|
      country.iso_code = code

      expect(country).not_to be_valid, "expected #{code} to be invalid"
    end
  end

  it "cannot be destroyed while it has employees" do
    expect(country.destroy).to be(false)
  end
end
