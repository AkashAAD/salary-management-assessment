# Salary statistics. All figures are annualized and reported per currency,
# because amounts in different currencies cannot be combined.
# Terminated employees are excluded.
class SalaryInsights
  GROUPS = { "job_title" => "jobs.title", "department" => "jobs.department", "level" => "jobs.level" }.freeze

  ANNUAL = Employee::ANNUAL_SALARY_SQL
  AGGREGATES = [
    "COUNT(*)", "MIN(#{ANNUAL})", "MAX(#{ANNUAL})", "AVG(#{ANNUAL})", "SUM(#{ANNUAL})"
  ].map { |sql| Arel.sql(sql) }.freeze

  def self.current_employees
    Employee.where.not(status: "terminated")
  end

  def self.overview
    rows = aggregate(
      current_employees.joins(:country),
      "countries.id", "countries.name", "employees.currency_code"
    )

    { headcount_by_status: Employee.group(:status).count, countries: country_overviews(rows) }
  end

  # Turns grouped rows into [group keys..., stats hash].
  def self.aggregate(scope, *group_columns)
    scope.group(*group_columns).order(*group_columns).pluck(*group_columns, *AGGREGATES).map do |row|
      *keys, headcount, min, max, average, total = row
      [ *keys, { headcount: headcount, min: money(min), max: money(max), average: money(average), total: money(total) } ]
    end
  end

  def self.country_overviews(rows)
    countries = rows.group_by { |id, name, _currency, _stats| [ name, id ] }

    countries.sort.map do |(name, id), country_rows|
      salaries = country_rows.map { |*, currency, stats| { currency_code: currency, **stats } }

      { id: id, name: name, headcount: salaries.sum { |salary| salary[:headcount] }, salaries: salaries }
    end
  end
  private_class_method :country_overviews

  def self.money(value)
    value.to_f.round(2)
  end

  def initialize(country, job_title: nil)
    @scope = self.class.current_employees.where(country_id: country.id)
    @scope = @scope.joins(:job).where(jobs: { title: job_title }) if job_title
  end

  def summary
    self.class.aggregate(@scope, "employees.currency_code").map do |currency, stats|
      { currency_code: currency, **stats, median: median(currency, stats[:headcount]) }
    end
  end

  def breakdown(group_by)
    column = GROUPS.fetch(group_by)

    self.class.aggregate(@scope.joins(:job), column, "employees.currency_code").map do |name, currency, stats|
      { name: name, currency_code: currency, **stats }
    end
  end

  private

  # Reads only the one or two middle rows.
  def median(currency, count)
    middle = @scope.where(currency_code: currency)
                   .order(Arel.sql(ANNUAL))
                   .offset((count - 1) / 2)
                   .limit(count.even? ? 2 : 1)
                   .pluck(Arel.sql(ANNUAL))

    self.class.money(middle.sum(&:to_f) / middle.size)
  end
end
