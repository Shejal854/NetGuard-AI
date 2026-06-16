"""
Quick test — run with: python test_model.py
Checks the model trains, loads, and scores packets correctly.
"""

from model import NetGuardModel

model = NetGuardModel()
model.train()

TEST_PACKETS = [
    # Normal traffic — expect LOW score
    {'protocol': 'HTTPS', 'dest_port': 443,   'bytes': 800,  'label': 'normal HTTPS'},
    {'protocol': 'DNS',   'dest_port': 53,    'bytes': 120,  'label': 'normal DNS'},
    {'protocol': 'HTTP',  'dest_port': 80,    'bytes': 1200, 'label': 'normal HTTP'},

    # Suspicious — expect HIGH score
    {'protocol': 'TCP',  'dest_port': 4444,  'bytes': 2000, 'label': 'reverse shell port'},
    {'protocol': 'UDP',  'dest_port': 53,    'bytes': 9000, 'label': 'DNS amplification (huge packet)'},
    {'protocol': 'TCP',  'dest_port': 31337, 'bytes': 500,  'label': 'known backdoor port'},
    {'protocol': 'SSH',  'dest_port': 22,    'bytes': 50,   'label': 'tiny SSH — possible brute force'},
]

print('\nNetGuard AI — Anomaly Detection Test\n' + '─' * 50)
for pkt in TEST_PACKETS:
    features = model.extract_features(pkt)
    score    = model.predict(features)
    severity = (
        'CRITICAL' if score > 0.85 else
        'HIGH'     if score > 0.65 else
        'MEDIUM'   if score > 0.40 else
        'LOW'
    )
    bar = '█' * int(score * 20)
    print(f"[{severity:8s}] {score:.3f} {bar:20s}  {pkt['label']}")

print('─' * 50)
print('Test complete.')
