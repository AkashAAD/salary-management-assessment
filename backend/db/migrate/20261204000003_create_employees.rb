class CreateEmployees < ActiveRecord::Migration[8.1]
  def change
    create_table :employees do |t|
      t.string :full_name, null: false
      t.string :email, null: false
      t.references :country, null: false, foreign_key: true
      t.references :job, null: false, foreign_key: true
      t.decimal :salary_amount, precision: 15, scale: 2, null: false
      t.string :currency_code, null: false, limit: 3
      t.string :pay_frequency, null: false
      t.string :status, null: false, default: "active"

      t.timestamps
    end

    add_index :employees, :email, unique: true
  end
end
