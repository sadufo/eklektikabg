-- Create hero_settings table
CREATE TABLE IF NOT EXISTS hero_settings (
  id SERIAL PRIMARY KEY,
  media_type VARCHAR(10) NOT NULL CHECK (media_type IN ('image', 'video')),
  media_url TEXT NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default hero settings
INSERT INTO hero_settings (media_type, media_url)
VALUES ('image', '/modern-furniture-showroom.png')
ON CONFLICT DO NOTHING;
