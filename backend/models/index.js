const mongoose = require('mongoose');

//  User 
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email:    { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role:     { type: String, enum: ['admin', 'viewer'], default: 'viewer' }
}, { timestamps: true });

// Firewall Rule
const ruleSchema = new mongoose.Schema({
  name:      { type: String, required: true },
  type:      { type: String, enum: ['domain', 'ip', 'application', 'host'], required: true },
  value:     { type: String, required: true },   // e.g. "192.168.4.0/24" or "malware.ru"
  action:    { type: String, enum: ['block', 'allow', 'flag'], default: 'block' },
  enabled:   { type: Boolean, default: true },
  hits:      { type: Number, default: 0 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

// Threat 
const threatSchema = new mongoose.Schema({
  sourceIp:    { type: String, required: true },
  destIp:      { type: String },
  destPort:    { type: Number },
  protocol:    { type: String },
  type:        { type: String },          // "SQL Injection", "Port Scan" etc.
  severity:    { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
  action:      { type: String, enum: ['blocked', 'flagged', 'allowed'], default: 'blocked' },
  mlScore:     { type: Number },          // anomaly score from ML service
  ruleMatched: { type: mongoose.Schema.Types.ObjectId, ref: 'Rule' },
  alertSent:   { type: Boolean, default: false },
  timestamp:   { type: Date, default: Date.now }
});

//  Log 
const logSchema = new mongoose.Schema({
  sourceIp:  { type: String },
  destIp:    { type: String },
  protocol:  { type: String },
  action:    { type: String, enum: ['BLOCK', 'ALLOW', 'WARN'] },
  message:   { type: String },
  bytes:     { type: Number },
  timestamp: { type: Date, default: Date.now }
});

//  Alert Config 
const alertConfigSchema = new mongoose.Schema({
  emailEnabled:    { type: Boolean, default: true },
  smsEnabled:      { type: Boolean, default: true },
  emailRecipient:  { type: String },
  phoneRecipient:  { type: String },
  minSeverity:     { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'high' },
  channels:        [{ type: String }]   // ['email', 'sms', 'slack']
}, { timestamps: true });

module.exports = {
  User:        mongoose.model('User', userSchema),
  Rule:        mongoose.model('Rule', ruleSchema),
  Threat:      mongoose.model('Threat', threatSchema),
  Log:         mongoose.model('Log', logSchema),
  AlertConfig: mongoose.model('AlertConfig', alertConfigSchema)
};
