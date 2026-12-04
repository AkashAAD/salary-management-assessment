Rails.application.routes.draw do
  get "up" => "rails/health#show", as: :rails_health_check

  namespace :api do
    namespace :v1 do
      get "test", to: "test#index"

      resources :employees, only: %i[index show create update destroy]
      resources :countries, only: :index
      resources :jobs, only: :index

      scope :insights, controller: :insights do
        get "overview"
        get "countries/:country_id/salaries", action: :salaries
        get "countries/:country_id/breakdown", action: :breakdown
      end
    end
  end
end
