const { Threat, Log } = require('../models');
const { sendAlerts } = require('./alertService');
const axios = require('axios');

const THREAT_TYPES = [
  { type: 'SQL Injection', severity: 'high',   protocol: 'HTTP',  port: 80 },
  { type: 'Port Scan',     severity: 'high',   protocol: 'TCP',   port: null },
  { type: 'Brute Force',   severity: 'medium', protocol: 'SSH',   port: 22 },
  { type: 'XSS Attack',    severity: 'high',   protocol: 'HTTPS', port: 443 },
  { type: 'DNS Anomaly',   severity: 'low',    protocol: 'DNS',   port: 53 },
  { type: 'DDoS Attempt',  severity: 'critical', protocol: 'UDP', port: null }
];

const SAMPLE_IPS = [
  '192.168.4.57', '10.0.0.134', '172.16.0.88',
  '203.0.113.52', '198.51.100.7', '10.0.0.201'
];

function randomItem(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function randomIp() { return randomItem(SAMPLE_IPS); }

async function getMlScore(packet) {
  try {
    const res = await axios.post(
      `${process.env.ML_SERVICE_URL || 'http://localhost:5001'}/predict`,
      packet,
      { timeout: 2000 }
    );
    return res.data.anomaly_score;
  } catch {
    return Math.random();  // fallback if ML service is down
  }
}

function simulateTraffic(io) {
  // Emit a new log entry every 2 seconds
  setInterval(async () => {
    const actions = ['BLOCK', 'ALLOW', 'ALLOW', 'ALLOW', 'WARN'];
    const action  = randomItem(actions);
    const sourceIp = randomIp();
    const messages = {
      BLOCK: `${sourceIp} → 10.0.0.1 — Malicious packet blocked`,
      ALLOW: `${randomIp()} → 8.8.8.8:53 — Traffic cleared`,
      WARN:  `${sourceIp} → 10.0.0.1:22 — Suspicious activity flagged`
    };

    const log = {
      sourceIp,
      destIp:   '10.0.0.1',
      protocol: randomItem(['TCP', 'UDP', 'HTTP', 'DNS']),
      action,
      message:  messages[action],
      bytes:    Math.floor(Math.random() * 1500),
      timestamp: new Date()
    };

    try {
      await Log.create(log);
    } catch { /* skip DB errors in simulation */ }
    io.emit('log:new', log);
  }, 2000);

  // Simulate a new threat every 15–30 seconds
  setInterval(async () => {
    if (Math.random() > 0.4) return;  // ~60% chance each interval

    const template  = randomItem(THREAT_TYPES);
    const sourceIp  = randomIp();
    const packetData = {
      source_ip: sourceIp,
      protocol:  template.protocol,
      dest_port: template.port,
      bytes:     Math.floor(Math.random() * 2000)
    };

    const mlScore = await getMlScore(packetData);

    const threat = {
      sourceIp,
      destIp:   '10.0.0.1',
      destPort:  template.port,
      protocol:  template.protocol,
      type:      template.type,
      severity:  mlScore > 0.8 ? 'critical' : template.severity,
      action:    'blocked',
      mlScore,
      timestamp: new Date()
    };

    try {
      const saved = await Threat.create(threat);
      io.emit('threat:new', saved);

      if (['high', 'critical'].includes(saved.severity)) {
        await sendAlerts(saved);
        saved.alertSent = true;
        await saved.save();
      }
    } catch { /* skip */ }
  }, 15000);
}

module.exports = { simulateTraffic };
