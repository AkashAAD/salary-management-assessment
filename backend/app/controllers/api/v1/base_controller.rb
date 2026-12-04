module Api
  module V1
    class BaseController < ApplicationController
      rescue_from ActiveRecord::RecordNotFound do |error|
        render json: { error: "#{error.model} not found" }, status: :not_found
      end

      rescue_from ActionController::ParameterMissing do |error|
        render json: { error: error.message }, status: :bad_request
      end

      # Two requests can pass the uniqueness validation at once; the index catches it.
      rescue_from ActiveRecord::RecordNotUnique do
        render json: { error: "Record already exists" }, status: :conflict
      end

      private

      def render_validation_errors(record)
        render json: { errors: record.errors.to_hash }, status: :unprocessable_content
      end
    end
  end
end
