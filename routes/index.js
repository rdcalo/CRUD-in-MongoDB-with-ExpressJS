const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  res.send('Welcome to my CRUD MongoDB + Express app!');
});

module.exports = router;
