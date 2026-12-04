module Api
  module V1
    class EmployeesController < BaseController
      DEFAULT_PER_PAGE = 25
      MAX_PER_PAGE = 100

      before_action :set_employee, only: %i[show update destroy]

      def index
        scope = EmployeeSearch.new(params).results
        total = scope.count
        employees = scope.includes(:country, :job).offset((page - 1) * per_page).limit(per_page)

        render json: {
          data: employees.map { |employee| serialize(employee) },
          meta: { page: page, per_page: per_page, total: total, total_pages: (total.to_f / per_page).ceil }
        }
      end

      def show
        render json: { data: serialize(@employee) }
      end

      def create
        employee = Employee.new(employee_params)
        return render_validation_errors(employee) unless employee.save

        render json: { data: serialize(employee) }, status: :created
      end

      def update
        return render_validation_errors(@employee) unless @employee.update(employee_params)

        render json: { data: serialize(@employee) }
      end

      def destroy
        @employee.destroy!
        head :no_content
      end

      private

      def set_employee
        @employee = Employee.find(params[:id])
      end

      def employee_params
        params.expect(employee: %i[full_name email country_id job_id salary_amount currency_code pay_frequency status])
      end

      def serialize(employee)
        EmployeeSerializer.new(employee).as_json
      end

      def page
        params[:page].to_s.to_i.clamp(1, 1_000_000)
      end

      def per_page
        requested = params[:per_page].to_s.to_i
        requested.positive? ? [ requested, MAX_PER_PAGE ].min : DEFAULT_PER_PAGE
      end
    end
  end
end
