-- Seed initial data for furniture store
-- Default admin credentials: admin@furniture.bg / Admin123!
-- IMPORTANT: Change these credentials after first login

-- Insert default admin user
-- Password hash is for: Admin123!
INSERT INTO admins (id, email, password, name, created_at, updated_at)
VALUES (
  'admin-default-001',
  'admin@furniture.bg',
  '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYIeWHNgm8i',
  'Administrator',
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
)
ON CONFLICT (email) DO NOTHING;

-- Insert default categories
INSERT INTO categories (id, name, name_en, slug, created_at, updated_at)
VALUES 
  ('cat-001', 'Дивани', 'Sofas', 'sofas', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('cat-002', 'Столове', 'Chairs', 'chairs', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('cat-003', 'Маси', 'Tables', 'tables', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('cat-004', 'Легла', 'Beds', 'beds', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('cat-005', 'Гардероби', 'Wardrobes', 'wardrobes', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('cat-006', 'Рафтове', 'Shelves', 'shelves', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT (slug) DO NOTHING;

-- Insert sample products
INSERT INTO products (id, name, name_en, description, description_en, price, image_url, category_id, in_stock, featured, created_at, updated_at)
VALUES 
  (
    'prod-001',
    'Модерен диван "Комфорт"',
    'Modern Sofa "Comfort"',
    'Елегантен триместен диван с меки възглавници и дървени крака. Перфектен за всяка всекидневна.',
    'Elegant three-seater sofa with soft cushions and wooden legs. Perfect for any living room.',
    1299.99,
    '/placeholder.svg?height=400&width=600',
    'cat-001',
    true,
    true,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
  ),
  (
    'prod-002',
    'Трапезен стол "Скандинавия"',
    'Dining Chair "Scandinavia"',
    'Минималистичен дизайн с дървена рамка и тапицирана седалка. Комбинация от стил и комфорт.',
    'Minimalist design with wooden frame and upholstered seat. Combination of style and comfort.',
    189.99,
    '/placeholder.svg?height=400&width=600',
    'cat-002',
    true,
    true,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
  ),
  (
    'prod-003',
    'Холна маса "Елеганс"',
    'Coffee Table "Elegance"',
    'Стилна холна маса от масивен дъб с модерен дизайн. Идеална за вашата всекидневна.',
    'Stylish coffee table made of solid oak with modern design. Ideal for your living room.',
    449.99,
    '/placeholder.svg?height=400&width=600',
    'cat-003',
    true,
    true,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
  ),
  (
    'prod-004',
    'Двойно легло "Луксор"',
    'Double Bed "Luxor"',
    'Комфортно тапицирано легло с висока табла и място за съхранение. Размер 160x200 см.',
    'Comfortable upholstered bed with high headboard and storage space. Size 160x200 cm.',
    899.99,
    '/placeholder.svg?height=400&width=600',
    'cat-004',
    true,
    false,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
  ),
  (
    'prod-005',
    'Гардероб "Класик"',
    'Wardrobe "Classic"',
    'Просторен гардероб с три врати, огледало и множество рафтове. Размери: 200x150x60 см.',
    'Spacious wardrobe with three doors, mirror and multiple shelves. Dimensions: 200x150x60 cm.',
    1599.99,
    '/placeholder.svg?height=400&width=600',
    'cat-005',
    true,
    false,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
  ),
  (
    'prod-006',
    'Библиотека "Модерна"',
    'Bookshelf "Modern"',
    'Отворена библиотека с пет рафта. Перфектна за книги, декорации и растения.',
    'Open bookshelf with five shelves. Perfect for books, decorations and plants.',
    329.99,
    '/placeholder.svg?height=400&width=600',
    'cat-006',
    true,
    false,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
  )
ON CONFLICT (id) DO NOTHING;
