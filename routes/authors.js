const express = require('express');
const { body, param } = require('express-validator');
const validate = require('../middleware/validate');

module.exports = (db) => {
  const router = express.Router();

  router.post('/',
    body('name').trim().isLength({ min: 1 }),
    body('bio').optional().trim().escape(),
    validate,
    (req, res, next) => {
      const { name, bio = '' } = req.cleanedBody;
      db.run(`INSERT INTO authors(name,bio) VALUES(?,?)`, [name, bio], function (err) {
        if (err) return next(err);
        res.status(201).json({ id: this.lastID, name, bio });
      });
    }
  );

  router.get('/', (req, res, next) => {
    db.all(`SELECT * FROM authors ORDER BY id DESC`, [], (err, rows) => {
      if (err) return next(err);
      res.json(rows);
    });
  });

router.get('/:id',
  param('id').isInt({ gt: 0 }),
  validate,
  (req, res, next) => {
    const id = parseInt(req.params.id, 10);
    db.get(`SELECT * FROM authors WHERE id=?`, [id], (err, author) => {
      if (err) return next(err);
      if (!author) return res.status(404).json({ message: 'Author not found' });

      db.all(
        `SELECT id, title, author_id, publication_date, isbn
         FROM books
         WHERE author_id = ?
         ORDER BY id DESC`,
        [id],
        (e, books) => {
          if (e) return next(e);
          res.json({ ...author, books });
        }
      );
    });
  }
);


  router.put('/:id',
    param('id').isInt({ gt: 0 }),
    body('name').optional().trim().isLength({ min: 1 }),
    body('bio').optional().trim().escape(),
    validate,
    (req, res, next) => {
      const id = parseInt(req.params.id,10);
      const { name, bio } = req.cleanedBody;
      const fields = [], values = [];
      if (name !== undefined) { fields.push('name=?'); values.push(name); }
      if (bio !== undefined) { fields.push('bio=?'); values.push(bio); }
      if (!fields.length) return res.status(400).json({ message: 'No fields to update' });
      values.push(id);
      db.run(`UPDATE authors SET ${fields.join(', ')} WHERE id=?`, values, function (err) {
        if (err) return next(err);
        if (this.changes === 0) return res.status(404).json({ message: 'Author not found' });
        res.json({ id, ...req.cleanedBody });
      });
    }
  );

  router.delete('/:id',
    param('id').isInt({ gt: 0 }),
    validate,
    (req, res, next) => {
      db.run(`DELETE FROM authors WHERE id=?`, [parseInt(req.params.id,10)], function (err) {
        if (err) return next(err);
        if (this.changes === 0) return res.status(404).json({ message: 'Author not found' });
        res.status(204).send();
      });
    }
  );

  return router;
};
