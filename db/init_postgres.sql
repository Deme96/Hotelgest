-- Gestão Hotelar - PostgreSQL schema and seed data
-- Run with: psql -U <dbuser> -d <dbname> -f db/init_postgres.sql

BEGIN;

-- Enable pgcrypto for secure password hashing (optional but recommended)
CREATE EXTENSION IF NOT EXISTS pgcrypto;



-- Resources (features/modules) that can be permissioned
CREATE TABLE IF NOT EXISTS resources (
  id SERIAL PRIMARY KEY,
  key TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  group_name TEXT
);



-- Users
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Per-user explicit permission overrides (if present, these apply specifically to the user)
CREATE TABLE IF NOT EXISTS user_permissions (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  resource_id INTEGER NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
  actions TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  PRIMARY KEY(user_id, resource_id)
);

-- Basic domain tables: rooms, reservations, expenses
CREATE TABLE IF NOT EXISTS rooms (
  id SERIAL PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name TEXT,
  capacity INTEGER DEFAULT 1,
  price NUMERIC(12,2) DEFAULT 0,
  status TEXT DEFAULT 'available'
);

CREATE TABLE IF NOT EXISTS reservations (
  id SERIAL PRIMARY KEY,
  guest_name TEXT NOT NULL,
  room_id INTEGER REFERENCES rooms(id),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status TEXT DEFAULT 'booked',
  created_by INTEGER REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS expenses (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  amount NUMERIC(12,2) NOT NULL,
  category TEXT,
  created_by INTEGER REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes for common lookups
CREATE INDEX IF NOT EXISTS idx_reservations_room ON reservations(room_id);
CREATE INDEX IF NOT EXISTS idx_expenses_created_by ON expenses(created_by);




-- Seed resources (grouped). Ensure ids are deterministic by using keys
INSERT INTO resources (key, name, group_name) VALUES
  ('dashboard', 'Dashboard', 'Administração & Serviços'),
  ('calendar', 'Calendário', 'Administração & Serviços'),
  ('rooms', 'Cómodos', 'Administração & Serviços'),
  ('reservations', 'Reservas', 'Administração & Serviços'),
  ('expenses', 'Despesas', 'Administração & Serviços'),
  ('meetings', 'Salas de Reunião', 'Serviços'),
  ('conferences', 'Salas de Conferência', 'Serviços'),
  ('restaurant', 'Restaurante & Bar', 'Serviços'),
  ('stock', 'Estoque', 'Serviços'),
  ('pool', 'Piscina & Lazer', 'Serviços'),
  ('accounting', 'Contabilidade', 'Financeiro'),
  ('hr', 'Recursos Humanos', 'Organização'),
  ('maintenance', 'Manutenção', 'Sistema')
ON CONFLICT (key) DO NOTHING;

-- Create an initial admin user (password: 'admin') - change immediately in production
DO $$
DECLARE
  v_user_id INTEGER;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM users WHERE username = 'admin') THEN
    INSERT INTO users (username, password_hash, name)
    VALUES (
      'admin',
      crypt('admin', gen_salt('bf')), -- requires pgcrypto
      'Administrador Principal'
    ) RETURNING id INTO v_user_id;

    -- Grant all permissions to this user
    INSERT INTO user_permissions (user_id, resource_id, actions)
    SELECT v_user_id, id, ARRAY['read','write','manage']::TEXT[]
    FROM resources;
  END IF;
END$$;

COMMIT;

-- Helpful queries:
-- List resources with id: SELECT * FROM resources ORDER BY group_name, name;
-- Check user permissions: SELECT u.username, res.key, up.actions FROM user_permissions up JOIN users u ON u.id=up.user_id JOIN resources res ON res.id=up.resource_id ORDER BY u.username;
-- To run: psql -U <user> -d <db> -f db/init_postgres.sql

