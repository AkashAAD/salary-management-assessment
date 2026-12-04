module Api
  module V1
    class CountriesController < BaseController
      def index
        render json: { data: Country.order(:name).as_json(only: %i[id name iso_code]) }
      end
    end
  end
end
