require "simplecov"

# Must start before any application code is loaded.
SimpleCov.start do
  enable_coverage :branch
  cover "{app,lib}/**/*.rb" # also report files that no spec loads
  skip "spec/"

  group "Controllers", "app/controllers"
  group "Models", "app/models"
  group "Queries", "app/queries"
  group "Serializers", "app/serializers"

  # Enforced only for full-suite runs (see config/ci.rb), so that running a
  # single spec file does not fail on coverage.
  if ENV["ENFORCE_COVERAGE"]
    coverage :line, minimum: 100
    coverage :branch, minimum: 100
  end
end

RSpec.configure do |config|
  config.expect_with :rspec do |expectations|
    expectations.include_chain_clauses_in_custom_matcher_descriptions = true
  end

  config.mock_with :rspec do |mocks|
    mocks.verify_partial_doubles = true
  end

  config.shared_context_metadata_behavior = :apply_to_host_groups
  config.disable_monkey_patching!

  # Random order exposes hidden dependencies between examples.
  # Reproduce a failing run with --seed.
  config.order = :random
  Kernel.srand config.seed
end
