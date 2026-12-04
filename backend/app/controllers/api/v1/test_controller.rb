module Api
  module V1
    class TestController < ApplicationController
      def index
        render json: { status: "ok", message: "Hello from Rails API" }
      end
    end
  end
end
