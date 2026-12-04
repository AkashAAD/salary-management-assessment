module Api
  module V1
    class JobsController < BaseController
      def index
        render json: { data: Job.order(:department, :title, :id).as_json(only: %i[id title department level]) }
      end
    end
  end
end
