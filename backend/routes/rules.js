const router = require('express').Router();
const { Rule } = require('../models');
const { auth, adminOnly } = require('../middleware/auth');

// GET /api/rules
router.get('/', auth, async (req, res) => {
  try {
    const rules = await Rule.find().sort({ createdAt: -1 });
    res.json(rules);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/rules
router.post('/', auth, adminOnly, async (req, res) => {
  try {
    const rule = await Rule.create({ ...req.body, createdBy: req.user.id });
    req.io.emit('rule:created', rule);
    res.status(201).json(rule);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/rules/:id/toggle
router.patch('/:id/toggle', auth, adminOnly, async (req, res) => {
  try {
    const rule = await Rule.findById(req.params.id);
    if (!rule) return res.status(404).json({ error: 'Rule not found' });
    rule.enabled = !rule.enabled;
    await rule.save();
    req.io.emit('rule:updated', rule);
    res.json(rule);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/rules/:id
router.put('/:id', auth, adminOnly, async (req, res) => {
  try {
    const rule = await Rule.findByIdAndUpdate(req.params.id, req.body, { new: true });
    req.io.emit('rule:updated', rule);
    res.json(rule);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/rules/:id
router.delete('/:id', auth, adminOnly, async (req, res) => {
  try {
    await Rule.findByIdAndDelete(req.params.id);
    req.io.emit('rule:deleted', { id: req.params.id });
    res.json({ message: 'Rule deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
