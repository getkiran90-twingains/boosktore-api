const express = require('express');
const { body, param } = require('express-validator');
const validate = require('../middleware/validate');

module.exports = (db) => {
  const router = express.Router();

  // Create a book
  router.post('/',
    body('title').trim().isLength({ min: 1 }),
    body('author_id').isInt({ gt: 0 }),
    body('publication_date').isISO8601(),
    body('isbn').trim().isLength({ min: 10 }),
    validate,
    (req, res, next) => {
      const { title, author_id, publication_date, isbn } = req.cleanedBody;
      const sql = `INSERT INTO books(title,author_id,publication_date,isbn) VALUES (?,?,?,?)`;
      db.run(sql, [title, author_id, publication_date, isbn], function (err) {
        if (err) return next(err);
        res.status(201).json({ id: this.lastID, title, author_id, publication_date, isbn });
      });
    }
  );

  // List all books
  router.get('/', (req, res, next) => {
    const sql = `
      SELECT b.*, a.name as author_name
      FROM books b JOIN authors a ON b.author_id = a.id
      ORDER BY b.id DESC`;
    db.all(sql, [], (err, rows) => {
      if (err) return next(err);
      res.json(rows);
    });
  });

  // Get one book
  router.get('/:id',
    param('id').isInt({ gt: 0 }),
    validate,
    (req, res, next) => {
      const id = parseInt(req.params.id, 10);
      const sql = `
        SELECT b.*, a.name as author_name
        FROM books b JOIN authors a ON b.author_id = a.id
        WHERE b.id = ?`;
      db.get(sql, [id], (err, row) => {
        if (err) return next(err);
        if (!row) return res.status(404).json({ message: 'Book not found' });
        res.json(row);
      });
    }
  );

  // Update a book
  router.put('/:id',
    param('id').isInt({ gt: 0 }),
    body('title').optional().trim().isLength({ min: 1 }),
    body('author_id').optional().isInt({ gt: 0 }),
    body('publication_date').optional().isISO8601(),
    body('isbn').optional().trim().isLength({ min: 10 }),
    validate,
    (req, res, next) => {
      const id = parseInt(req.params.id, 10);
      const { title, author_id, publication_date, isbn } = req.cleanedBody;
      const fields = [];
      const values = [];
      if (title !== undefined) { fields.push('title=?'); values.push(title); }
      if (author_id !== undefined) { fields.push('author_id=?'); values.push(author_id); }
      if (publication_date !== undefined) { fields.push('publication_date=?'); values.push(publication_date); }
      if (isbn !== undefined) { fields.push('isbn=?'); values.push(isbn); }
      if (!fields.length) return res.status(400).json({ message: 'No fields to update' });

      values.push(id);
      db.run(`UPDATE books SET ${fields.join(', ')} WHERE id=?`, values, function (err) {
        if (err) return next(err);
        if (this.changes === 0) return res.status(404).json({ message: 'Book not found' });
        res.json({ id, ...req.cleanedBody });
      });
    }
  );

  // Delete a book
  router.delete('/:id',
    param('id').isInt({ gt: 0 }),
    validate,
    (req, res, next) => {
      const id = parseInt(req.params.id, 10);
      db.run(`DELETE FROM books WHERE id=?`, [id], function (err) {
        if (err) return next(err);
        if (this.changes === 0) return res.status(404).json({ message: 'Book not found' });
        res.status(204).send();
      });
    }
  );

  return router;
};
