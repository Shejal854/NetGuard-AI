const router = require('express').Router();
const { AlertConfig } = require('../models');
const { auth, adminOnly } = require('../middleware/auth');

// GET /api/alerts/config
router.get('/config', auth, async (req, res) => {
  try {
    let config = await AlertConfig.findOne();
    if (!config) config = await AlertConfig.create({});
    res.json(config);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/alerts/config
router.put('/config', auth, adminOnly, async (req, res) => {
  try {
    const config = await AlertConfig.findOneAndUpdate({}, req.body, { new: true, upsert: true });
    res.json(config);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
