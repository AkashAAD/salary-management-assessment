module Api
  module V1
    class InsightsController < BaseController
      before_action :set_country, only: %i[salaries breakdown]

      def overview
        render json: { data: SalaryInsights.overview }
      end

      def salaries
        job_title = params[:job_title].to_s.presence

        render json: {
          data: {
            country: country_json,
            job_title: job_title,
            salaries: SalaryInsights.new(@country, job_title: job_title).summary
          }
        }
      end

      def breakdown
        group_by = params[:group_by].to_s.presence || "job_title"
        unless SalaryInsights::GROUPS.key?(group_by)
          return render json: { error: "group_by must be one of: #{SalaryInsights::GROUPS.keys.join(', ')}" },
                        status: :bad_request
        end

        render json: {
          data: { country: country_json, group_by: group_by, groups: SalaryInsights.new(@country).breakdown(group_by) }
        }
      end

      private

      def set_country
        @country = Country.find(params[:country_id])
      end

      def country_json
        @country.as_json(only: %i[id name iso_code])
      end
    end
  end
end
