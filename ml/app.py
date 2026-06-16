"""
NetGuard AI — ML Anomaly Detection Service
Uses Isolation Forest to score network packets in real-time.
Run: python app.py
"""

import os
import json
import numpy as np
from flask import Flask, request, jsonify
from flask_cors import CORS
from model import NetGuardModel

app = Flask(__name__)
CORS(app)

# Load or train model on startup
model = NetGuardModel()
model.load_or_train()


@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'model': model.is_trained})


@app.route('/predict', methods=['POST'])
def predict():
    """
    Accepts a single packet dict and returns an anomaly score (0–1).
    Higher score = more anomalous = more likely malicious.

    Expected JSON body:
    {
        "source_ip": "192.168.1.1",
        "protocol":  "TCP",
        "dest_port": 80,
        "bytes":     1500
    }
    """
    data = request.get_json()
    if not data:
        return jsonify({'error': 'No data provided'}), 400

    try:
        features = model.extract_features(data)
        score    = model.predict(features)
        label    = (
            'critical' if score > 0.85 else
            'high'     if score > 0.65 else
            'medium'   if score > 0.40 else
            'low'
        )
        return jsonify({
            'anomaly_score': round(float(score), 4),
            'severity':      label,
            'is_anomaly':    score > 0.50
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/predict/batch', methods=['POST'])
def predict_batch():
    """
    Accepts a list of packets and returns scores for each.
    """
    packets = request.get_json()
    if not isinstance(packets, list):
        return jsonify({'error': 'Expected a list of packets'}), 400

    results = []
    for pkt in packets:
        features = model.extract_features(pkt)
        score    = model.predict(features)
        results.append({
            'anomaly_score': round(float(score), 4),
            'is_anomaly':    score > 0.50
        })
    return jsonify(results)


@app.route('/retrain', methods=['POST'])
def retrain():
    """Retrain the model with new labeled data."""
    data = request.get_json()
    if not data or 'samples' not in data:
        return jsonify({'error': 'samples required'}), 400

    model.retrain(data['samples'])
    return jsonify({'status': 'retrained', 'samples': len(data['samples'])})


if __name__ == '__main__':
    port = int(os.environ.get('ML_PORT', 5001))
    print(f'NetGuard AI ML service running on port {port}')
    app.run(host='0.0.0.0', port=port, debug=False)
