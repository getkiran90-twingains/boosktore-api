require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const path = require('path');
const { db, initDb } = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

// Security & core middleware
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// Routes
const booksRouter = require('./routes/books')(db);
const authorsRouter = require('./routes/authors')(db);
const usersRouter = require('./routes/users')(db);

app.use('/api/books', booksRouter);
app.use('/api/authors', authorsRouter);
app.use('/api/users', usersRouter);

// OpenAPI docs
const swaggerDoc = YAML.load(path.join(__dirname, 'docs', 'openapi.yaml'));
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDoc));

// Central error handler
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({
    message: status === 500 ? 'Server error' : err.message,
    ...(process.env.NODE_ENV !== 'production' && { detail: err.message })
  });
});

initDb().then(() => {
  app.listen(PORT, () => console.log(`✅ API running at http://localhost:${PORT} (Docs at /docs)`));
});
