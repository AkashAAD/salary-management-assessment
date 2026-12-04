# Filtering and sorting for the employee list.
class EmployeeSearch
  SORTS = {
    "full_name" => "employees.full_name",
    "annual_salary" => Employee::ANNUAL_SALARY_SQL,
    "created_at" => "employees.created_at"
  }.freeze

  def initialize(params)
    @params = params
  end

  def results
    scope = Employee.all
    scope = search(scope)
    scope = scope.where(country_id: @params[:country_id]) if @params[:country_id].present?
    scope = scope.where(job_id: @params[:job_id]) if @params[:job_id].present?
    scope = scope.where(status: @params[:status]) if @params[:status].present?
    scope = scope.joins(:job).where(jobs: { department: @params[:department] }) if @params[:department].present?
    sort(scope)
  end

  private

  def search(scope)
    term = @params[:q].to_s.strip
    return scope if term.empty?

    pattern = "%#{Employee.sanitize_sql_like(term)}%"
    scope.where("employees.full_name LIKE :q ESCAPE '\\' OR employees.email LIKE :q ESCAPE '\\'", q: pattern)
  end

  # Only allow-listed columns reach SQL. id breaks ties so pages stay stable.
  def sort(scope)
    column = SORTS.fetch(@params[:sort].to_s, SORTS["full_name"])
    direction = @params[:direction].to_s == "desc" ? "DESC" : "ASC"
    scope.order(Arel.sql("#{column} #{direction}"), :id)
  end
end
