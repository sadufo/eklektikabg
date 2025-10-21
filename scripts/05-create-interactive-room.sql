-- Create interactive_rooms table
CREATE TABLE IF NOT EXISTS interactive_rooms (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  name_en TEXT NOT NULL,
  image_url TEXT NOT NULL,
  is_active BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create room_hotspots table
CREATE TABLE IF NOT EXISTS room_hotspots (
  id TEXT PRIMARY KEY,
  room_id TEXT NOT NULL REFERENCES interactive_rooms(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  x_position DECIMAL(5,2) NOT NULL CHECK (x_position >= 0 AND x_position <= 100),
  y_position DECIMAL(5,2) NOT NULL CHECK (y_position >= 0 AND y_position <= 100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_room_hotspots_room ON room_hotspots(room_id);
CREATE INDEX IF NOT EXISTS idx_room_hotspots_product ON room_hotspots(product_id);
CREATE INDEX IF NOT EXISTS idx_interactive_rooms_active ON interactive_rooms(is_active);

-- Insert default interactive room
INSERT INTO interactive_rooms (id, name, name_en, image_url, is_active)
VALUES (
  'room-default',
  'Нашата витрина',
  'Our Showroom',
  '/placeholder.svg?height=800&width=1200',
  false
)
ON CONFLICT (id) DO NOTHING;
