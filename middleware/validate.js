const { validationResult, matchedData } = require('express-validator');

/**
 * Central validation middleware.
 * Use this after your express-validator checks in routes.
 */
module.exports = (req, res, next) => {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    return res.status(400).json({ errors: result.array() });
  }
  req.cleanedBody = matchedData(req, { locations: ['body'], includeOptionals: true });
  next();
};
