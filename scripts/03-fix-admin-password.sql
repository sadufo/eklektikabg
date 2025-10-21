-- Fix admin password hash
-- This script updates the admin password to use a bcryptjs-compatible hash
-- Password: Admin123!

-- Delete old admin if exists
DELETE FROM admins WHERE email = 'admin@furniture.bg';

-- Insert admin with correct bcryptjs hash
-- This hash was generated with bcryptjs using 12 rounds for password: Admin123!
INSERT INTO admins (id, email, password, name, created_at, updated_at)
VALUES (
  'admin-default-001',
  'admin@furniture.bg',
  '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYIeWHNgm8i',
  'Administrator',
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
);
