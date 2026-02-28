-- AP Food Distribution System Database Schema
-- PostgreSQL Schema for complete food distribution management in Andhra Pradesh

-- Create extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Users table for authentication
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  role VARCHAR(50) NOT NULL CHECK (role IN ('admin', 'supervisor', 'center_staff', 'auditor')),
  center_id UUID,
  is_active BOOLEAN DEFAULT true,
  last_login TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT valid_email CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$')
);

-- Centers/Schools table
CREATE TABLE IF NOT EXISTS centers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  center_code VARCHAR(50) UNIQUE NOT NULL,
  location VARCHAR(255),
  latitude NUMERIC(10, 8),
  longitude NUMERIC(11, 8),
  center_type VARCHAR(50) NOT NULL CHECK (center_type IN ('school', 'nutrition_center')),
  block VARCHAR(100),
  district VARCHAR(100) DEFAULT 'Andhra Pradesh',
  pin_code VARCHAR(10),
  capacity INTEGER,
  status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Meal categories/types table
CREATE TABLE IF NOT EXISTS meal_types (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  description TEXT,
  calories INTEGER,
  protein_grams INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Daily meal entries/distribution records
CREATE TABLE IF NOT EXISTS meal_entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  center_id UUID NOT NULL,
  meal_date DATE NOT NULL,
  meal_type_id UUID,
  quantity_prepared INTEGER,
  quantity_distributed INTEGER,
  beneficiaries_count INTEGER,
  remarks TEXT,
  photo_url VARCHAR(500),
  status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'rejected')),
  created_by UUID,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (center_id) REFERENCES centers(id) ON DELETE CASCADE,
  FOREIGN KEY (meal_type_id) REFERENCES meal_types(id),
  FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Attendance tracking
CREATE TABLE IF NOT EXISTS attendance (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  center_id UUID NOT NULL,
  date DATE NOT NULL,
  beneficiaries_present INTEGER,
  beneficiaries_absent INTEGER,
  beneficiaries_total INTEGER,
  notes TEXT,
  recorded_by UUID,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (center_id) REFERENCES centers(id) ON DELETE CASCADE,
  FOREIGN KEY (recorded_by) REFERENCES users(id),
  UNIQUE(center_id, date)
);

-- Stock/Inventory management
CREATE TABLE IF NOT EXISTS stock (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  center_id UUID NOT NULL,
  item_name VARCHAR(255) NOT NULL,
  item_code VARCHAR(50),
  category VARCHAR(100),
  quantity_on_hand INTEGER DEFAULT 0,
  quantity_reserved INTEGER DEFAULT 0,
  unit_of_measure VARCHAR(20),
  reorder_level INTEGER,
  supplier VARCHAR(255),
  last_received_date DATE,
  expiry_date DATE,
  cost_per_unit NUMERIC(10, 2),
  status VARCHAR(50) DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (center_id) REFERENCES centers(id) ON DELETE CASCADE
);

-- Stock transaction history
CREATE TABLE IF NOT EXISTS stock_transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  stock_id UUID NOT NULL,
  transaction_type VARCHAR(50) NOT NULL CHECK (transaction_type IN ('receipt', 'usage', 'adjustment', 'waste')),
  quantity INTEGER NOT NULL,
  transaction_date DATE NOT NULL,
  notes TEXT,
  created_by UUID,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (stock_id) REFERENCES stock(id) ON DELETE CASCADE,
  FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Audit logs for tracking all activities
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  action VARCHAR(255) NOT NULL,
  entity_type VARCHAR(100),
  entity_id UUID,
  user_id UUID,
  center_id UUID,
  changes JSONB,
  ip_address VARCHAR(45),
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (center_id) REFERENCES centers(id)
);

-- Photo verification records for meal distribution
CREATE TABLE IF NOT EXISTS photo_verifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  meal_entry_id UUID NOT NULL,
  photo_url VARCHAR(500) NOT NULL,
  verified_by UUID,
  verification_status VARCHAR(50) DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'rejected')),
  verification_notes TEXT,
  verified_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (meal_entry_id) REFERENCES meal_entries(id) ON DELETE CASCADE,
  FOREIGN KEY (verified_by) REFERENCES users(id)
);

-- Create indexes for performance optimization
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_center_id ON users(center_id);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_centers_district ON centers(district);
CREATE INDEX idx_centers_block ON centers(block);
CREATE INDEX idx_meal_entries_center_date ON meal_entries(center_id, meal_date);
CREATE INDEX idx_meal_entries_status ON meal_entries(status);
CREATE INDEX idx_attendance_center_date ON attendance(center_id, date);
CREATE INDEX idx_stock_center ON stock(center_id);
CREATE INDEX idx_stock_expiry ON stock(expiry_date);
CREATE INDEX idx_stock_transactions_stock ON stock_transactions(stock_id);
CREATE INDEX idx_stock_transactions_date ON stock_transactions(transaction_date);
CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_center ON audit_logs(center_id);
CREATE INDEX idx_audit_logs_timestamp ON audit_logs(timestamp);
CREATE INDEX idx_photo_verifications_meal ON photo_verifications(meal_entry_id);
CREATE INDEX idx_photo_verifications_status ON photo_verifications(verification_status);

-- Create triggers for automatic timestamp updates
CREATE OR REPLACE FUNCTION update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER users_updated_at BEFORE UPDATE ON users
FOR EACH ROW EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER centers_updated_at BEFORE UPDATE ON centers
FOR EACH ROW EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER meal_entries_updated_at BEFORE UPDATE ON meal_entries
FOR EACH ROW EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER stock_updated_at BEFORE UPDATE ON stock
FOR EACH ROW EXECUTE FUNCTION update_timestamp();

-- Create sample data for testing
INSERT INTO meal_types (name, description, calories, protein_grams) VALUES
  ('Rice and Curry', 'Rice with curry preparation', 350, 12),
  ('Wheat Bread with Vegetables', 'Wheat bread with mixed vegetables', 280, 10),
  ('Pulao', 'Mixed vegetable rice with spices', 320, 11),
  ('Dal Rice', 'Rice with lentil preparation', 300, 15)
ON CONFLICT DO NOTHING;

-- Create a default admin user (password: admin123, hashed with bcrypt)
INSERT INTO users (email, password_hash, full_name, role, is_active) VALUES
  ('admin@apfood.gov.in', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5YmMxSUqv2gna', 'System Administrator', 'admin', true)
ON CONFLICT (email) DO NOTHING;
