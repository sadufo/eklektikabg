-- Удаление старых таблиц с camelCase именами
-- Эти таблицы были созданы по ошибке и не используются

DROP TABLE IF EXISTS "Admin" CASCADE;
DROP TABLE IF EXISTS "Category" CASCADE;

-- Теперь используются только правильные таблицы:
-- admins, categories, products, action_logs
