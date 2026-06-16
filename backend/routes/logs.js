// logs.js 
const logRouter = require('express').Router();
const { Log } = require('../models');
const { auth } = require('../middleware/auth');

logRouter.get('/', auth, async (req, res) => {
  try {
    const logs = await Log.find().sort({ timestamp: -1 }).limit(100);
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

logRouter.post('/', async (req, res) => {
  try {
    const log = await Log.create(req.body);
    req.io.emit('log:new', log);
    res.status(201).json(log);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = logRouter;
