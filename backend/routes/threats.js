const router = require('express').Router();
const { Threat } = require('../models');
const { auth } = require('../middleware/auth');
const { sendAlerts } = require('../utils/alertService');

// GET /api/threats
router.get('/', auth, async (req, res) => {
  try {
    const { severity, action, limit = 50, page = 1 } = req.query;
    const filter = {};
    if (severity) filter.severity = severity;
    if (action) filter.action = action;

    const threats = await Threat.find(filter)
      .sort({ timestamp: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    const total = await Threat.countDocuments(filter);
    res.json({ threats, total, page: Number(page) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/threats/stats — for dashboard metrics
router.get('/stats', auth, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [total, todayCount, bySeverity, byType] = await Promise.all([
      Threat.countDocuments(),
      Threat.countDocuments({ timestamp: { $gte: today } }),
      Threat.aggregate([{ $group: { _id: '$severity', count: { $sum: 1 } } }]),
      Threat.aggregate([{ $group: { _id: '$type', count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 6 }])
    ]);

    res.json({ total, todayCount, bySeverity, byType });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/threats/heatmap — returns hourly counts for last 7 days
router.get('/heatmap', auth, async (req, res) => {
  try {
    const since = new Date();
    since.setDate(since.getDate() - 7);

    const data = await Threat.aggregate([
      { $match: { timestamp: { $gte: since } } },
      {
        $group: {
          _id: {
            dayOfWeek: { $dayOfWeek: '$timestamp' },
            hour:       { $hour: '$timestamp' }
          },
          count: { $sum: 1 }
        }
      }
    ]);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/threats — called internally or by ML service
router.post('/', async (req, res) => {
  try {
    const threat = await Threat.create(req.body);
    req.io.emit('threat:new', threat);

    // Send alerts for high/critical threats
    if (['high', 'critical'].includes(threat.severity) && !threat.alertSent) {
      await sendAlerts(threat);
      threat.alertSent = true;
      await threat.save();
    }

    res.status(201).json(threat);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
