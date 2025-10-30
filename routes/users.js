const express = require('express');
const { body, param } = require('express-validator');
const validate = require('../middleware/validate');

module.exports = (db) => {
  const router = express.Router();

  router.post('/',
    body('name').trim().isLength({ min: 1 }),
    body('email').trim().isEmail().normalizeEmail(),
    validate,
    (req, res, next) => {
      const { name, email } = req.cleanedBody;
      db.run(`INSERT INTO users(name,email) VALUES(?,?)`, [name, email], function (err) {
        if (err) return next(err);
        res.status(201).json({ id: this.lastID, name, email });
      });
    }
  );

  router.get('/', (req, res, next) => {
    db.all(`SELECT id,name,email FROM users ORDER BY id DESC`, [], (err, rows) => {
      if (err) return next(err);
      res.json(rows);
    });
  });

  router.get('/:id',
    param('id').isInt({ gt: 0 }),
    validate,
    (req, res, next) => {
      const id = parseInt(req.params.id,10);
      db.get(`SELECT id,name,email FROM users WHERE id=?`, [id], (err, row) => {
        if (err) return next(err);
        if (!row) return res.status(404).json({ message: 'User not found' });
        db.all(
          `SELECT b.* FROM purchases p JOIN books b ON p.book_id=b.id WHERE p.user_id=?`,
          [id],
          (e, books) => {
            if (e) return next(e);
            res.json({ ...row, purchased_books: books });
          }
        );
      });
    }
  );

  router.put('/:id',
    param('id').isInt({ gt: 0 }),
    body('name').optional().trim().isLength({ min: 1 }),
    body('email').optional().trim().isEmail().normalizeEmail(),
    validate,
    (req, res, next) => {
      const id = parseInt(req.params.id,10);
      const { name, email } = req.cleanedBody;
      const fields = [], values = [];
      if (name !== undefined) { fields.push('name=?'); values.push(name); }
      if (email !== undefined) { fields.push('email=?'); values.push(email); }
      if (!fields.length) return res.status(400).json({ message: 'No fields to update' });
      values.push(id);
      db.run(`UPDATE users SET ${fields.join(', ')} WHERE id=?`, values, function (err) {
        if (err) return next(err);
        if (this.changes === 0) return res.status(404).json({ message: 'User not found' });
        res.json({ id, ...req.cleanedBody });
      });
    }
  );

  router.delete('/:id',
    param('id').isInt({ gt: 0 }),
    validate,
    (req, res, next) => {
      db.run(`DELETE FROM users WHERE id=?`, [parseInt(req.params.id,10)], function (err) {
        if (err) return next(err);
        if (this.changes === 0) return res.status(404).json({ message: 'User not found' });
        res.status(204).send();
      });
    }
  );

  // Record a purchase (user buys a book)
  router.post('/:id/purchases',
    param('id').isInt({ gt: 0 }),
    body('book_id').isInt({ gt: 0 }),
    validate,
    (req, res, next) => {
      const userId = parseInt(req.params.id,10);
      const { book_id } = req.cleanedBody;
      db.run(`INSERT OR IGNORE INTO purchases(user_id,book_id) VALUES(?,?)`, [userId, book_id], function (err) {
        if (err) return next(err);
        res.status(201).json({ user_id: userId, book_id });
      });
    }
  );

  return router;
};
