"""
NetGuard AI — Isolation Forest anomaly detection model.
Trains on synthetic normal traffic and flags deviations as threats.
"""

import os
import numpy as np
import joblib
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler

MODEL_PATH  = 'netguard_model.pkl'
SCALER_PATH = 'netguard_scaler.pkl'

# Protocol → integer encoding
PROTOCOL_MAP = {
    'TCP': 0, 'UDP': 1, 'HTTP': 2, 'HTTPS': 3,
    'DNS': 4, 'SSH': 5, 'FTP': 6, 'ICMP': 7
}

# Known-safe ports
SAFE_PORTS  = {80, 443, 53, 22, 21, 25, 110, 143, 3306, 5432}

# Known-suspicious ports
RISKY_PORTS = {4444, 1337, 31337, 6666, 6667, 9999, 8888, 12345}


def _port_risk(port):
    if port is None:
        return 0.5
    if port in RISKY_PORTS:
        return 1.0
    if port in SAFE_PORTS:
        return 0.0
    if port < 1024:
        return 0.2
    if port > 49152:
        return 0.7
    return 0.3


class NetGuardModel:
    def __init__(self):
        self.model      = None
        self.scaler     = None
        self.is_trained = False

    # ── Feature Engineering ────────────────────────────────────────────────────
    def extract_features(self, packet: dict) -> np.ndarray:
        """
        Converts a raw packet dict into a fixed-length numeric feature vector.

        Features:
          [0] protocol_code   — integer encoding of protocol
          [1] dest_port       — destination port (0 if null)
          [2] port_risk       — heuristic port danger score 0–1
          [3] bytes_kb        — packet size in KB (log-scaled)
          [4] is_high_port    — 1 if dest_port > 49152
          [5] is_risky_proto  — 1 if protocol is SSH/FTP
        """
        proto    = str(packet.get('protocol', 'TCP')).upper()
        port     = packet.get('dest_port')
        if port is not None:
            try: port = int(port)
            except: port = None

        bytes_   = max(int(packet.get('bytes', 500)), 1)

        features = np.array([
            PROTOCOL_MAP.get(proto, 4),           # [0] protocol
            port if port is not None else 0,       # [1] port
            _port_risk(port),                      # [2] port risk
            np.log1p(bytes_) / 10.0,               # [3] log bytes
            1 if (port or 0) > 49152 else 0,       # [4] high port flag
            1 if proto in ('SSH', 'FTP') else 0,   # [5] risky protocol
        ], dtype=np.float32)

        return features.reshape(1, -1)

    # ── Training ───────────────────────────────────────────────────────────────
    def _generate_normal_traffic(self, n=2000):
        """Synthesise normal network traffic for unsupervised training."""
        rng = np.random.default_rng(42)
        rows = []
        for _ in range(n):
            proto = rng.choice(list(PROTOCOL_MAP.values()))
            port  = rng.choice([80, 443, 53, 22, 3306, 5432, 8080, 8443])
            bytes_= rng.integers(64, 1500)
            rows.append([
                proto,
                port,
                _port_risk(port),
                np.log1p(bytes_) / 10.0,
                0,
                1 if proto == PROTOCOL_MAP['SSH'] else 0
            ])
        return np.array(rows, dtype=np.float32)

    def train(self):
        X = self._generate_normal_traffic()

        self.scaler = StandardScaler()
        X_scaled    = self.scaler.fit_transform(X)

        self.model  = IsolationForest(
            n_estimators=200,
            contamination=0.05,   # assume 5% anomalies
            random_state=42,
            max_samples='auto'
        )
        self.model.fit(X_scaled)
        self.is_trained = True

        joblib.dump(self.model,  MODEL_PATH)
        joblib.dump(self.scaler, SCALER_PATH)
        print('Model trained and saved.')

    def load_or_train(self):
        if os.path.exists(MODEL_PATH) and os.path.exists(SCALER_PATH):
            self.model      = joblib.load(MODEL_PATH)
            self.scaler     = joblib.load(SCALER_PATH)
            self.is_trained = True
            print('Model loaded from disk.')
        else:
            print('No saved model found. Training from scratch…')
            self.train()

    def retrain(self, samples: list):
        """Retrain model with new labeled samples (dicts with packet fields)."""
        rows = []
        for s in samples:
            rows.append(self.extract_features(s).flatten())
        X = np.array(rows, dtype=np.float32)

        base = self._generate_normal_traffic()
        X    = np.vstack([base, X])

        self.scaler = StandardScaler()
        X_scaled    = self.scaler.fit_transform(X)
        self.model  = IsolationForest(n_estimators=200, contamination=0.05, random_state=42)
        self.model.fit(X_scaled)
        self.is_trained = True

        joblib.dump(self.model,  MODEL_PATH)
        joblib.dump(self.scaler, SCALER_PATH)

    # ── Inference ──────────────────────────────────────────────────────────────
    def predict(self, features: np.ndarray) -> float:
        """
        Returns an anomaly score in [0, 1].
        Isolation Forest raw scores are in [-0.5, 0.5]; we normalise to [0, 1].
        """
        if not self.is_trained:
            raise RuntimeError('Model not trained yet')

        X_scaled    = self.scaler.transform(features)
        raw_score   = self.model.decision_function(X_scaled)[0]  # higher = more normal
        # Flip and normalise: anomalies get high score
        normalised  = 1.0 - (raw_score + 0.5)
        return float(np.clip(normalised, 0.0, 1.0))
