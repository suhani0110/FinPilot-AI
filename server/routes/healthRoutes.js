const express = require('express');

const router = express.Router();

router.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'FinPilot AI Backend Running',
    version: 'v1',
  });
});

module.exports = router;
