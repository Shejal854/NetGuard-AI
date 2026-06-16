const nodemailer = require('nodemailer');
const { AlertConfig } = require('../models');

let transporter = null;
if (process.env.SMTP_USER && process.env.SMTP_PASS) {
  transporter = nodemailer.createTransport({
    host:   process.env.SMTP_HOST,
    port:   Number(process.env.SMTP_PORT),
    secure: false,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });
}

async function sendEmailAlert(threat, recipient) {
  if (!transporter) { console.log('Email not configured, skipping.'); return; }

  const severityColors = { low: '#1D9E75', medium: '#EF9F27', high: '#E24B4A', critical: '#A32D2D' };
  const color = severityColors[threat.severity] || '#E24B4A';

  await transporter.sendMail({
    from: `"NetGuard AI" <${process.env.SMTP_USER}>`,
    to:   recipient,
    subject: `[${threat.severity.toUpperCase()}] Threat Detected — ${threat.type}`,
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto;border:1px solid #eee;border-radius:8px;overflow:hidden">
        <div style="background:${color};padding:16px 20px">
          <h2 style="color:#fff;margin:0;font-size:16px">⚠ NetGuard AI — Threat Alert</h2>
        </div>
        <div style="padding:20px">
          <table style="width:100%;font-size:14px;border-collapse:collapse">
            <tr><td style="color:#666;padding:6px 0">Severity</td><td><strong style="color:${color}">${threat.severity.toUpperCase()}</strong></td></tr>
            <tr><td style="color:#666;padding:6px 0">Type</td><td>${threat.type}</td></tr>
            <tr><td style="color:#666;padding:6px 0">Source IP</td><td><code>${threat.sourceIp}</code></td></tr>
            <tr><td style="color:#666;padding:6px 0">Protocol</td><td>${threat.protocol || 'N/A'}</td></tr>
            <tr><td style="color:#666;padding:6px 0">Action</td><td>${threat.action.toUpperCase()}</td></tr>
            <tr><td style="color:#666;padding:6px 0">ML Score</td><td>${threat.mlScore != null ? threat.mlScore.toFixed(3) : 'N/A'}</td></tr>
            <tr><td style="color:#666;padding:6px 0">Time</td><td>${new Date(threat.timestamp).toLocaleString()}</td></tr>
          </table>
          <p style="margin-top:16px;font-size:12px;color:#999">Login to your NetGuard AI dashboard to review and manage this threat.</p>
        </div>
      </div>
    `
  });
}

async function sendAlerts(threat) {
  try {
    const config = await AlertConfig.findOne();
    if (!config) return;

    const severityOrder = ['low', 'medium', 'high', 'critical'];
    const threatIndex = severityOrder.indexOf(threat.severity);
    const minIndex   = severityOrder.indexOf(config.minSeverity);
    if (threatIndex < minIndex) return;

    if (config.emailEnabled && config.emailRecipient) {
      await sendEmailAlert(threat, config.emailRecipient);
    }

    console.log(`Alert processed for threat ${threat._id}`);
  } catch (err) {
    console.error('Alert sending failed:', err.message);
  }
}

module.exports = { sendAlerts };