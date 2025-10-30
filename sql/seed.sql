-- Authors
INSERT OR IGNORE INTO authors(id, name, bio) VALUES
(1, 'Jane Austen','English novelist'),
(2, 'George Orwell','English novelist and critic');

-- Books (note: set fixed IDs to keep purchases stable)
INSERT OR IGNORE INTO books(id, title, author_id, publication_date, isbn) VALUES
(1, 'Pride and Prejudice', 1, '1813-01-28', '1111111111111'),
(2, '1984', 2, '1949-06-08', '2222222222222');

-- Users
INSERT OR IGNORE INTO users(id, name, email) VALUES
(1, 'Alice','alice@example.com'),
(2, 'Bob','bob@example.com');

-- Purchases
INSERT OR IGNORE INTO purchases(user_id, book_id) VALUES
(1,1),(1,2),(2,2);
