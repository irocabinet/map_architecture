from flask import Flask, jsonify, request
from flask_cors import CORS
import json
import os

app = Flask(__name__)
CORS(app)

DATA_FILE = "flows.json"

# load din fisier
def load_data():
    if os.path.exists(DATA_FILE):
        with open(DATA_FILE) as f:
            return json.load(f)
    return {
        "root": {
            "nodes": [
                {"id": "1", "label": "System", "position": {"x": 100, "y": 100}, "child": "system"},
                {"id": "2", "label": "Middleware", "position": {"x": 400, "y": 100}, "child": "middleware"},
                {"id": "3", "label": "Backend", "position": {"x": 700, "y": 100}, "child": "backend"}
            ],
            "edges": [
                {"id": "e1", "source": "1", "target": "2"},
                {"id": "e2", "source": "2", "target": "3"}
            ]
        },
        "system": {"nodes": [], "edges": []},
        "middleware": {"nodes": [], "edges": []},
        "backend": {"nodes": [], "edges": []}
    }


# save in fisier
def save_data(data):
    with open(DATA_FILE, "w") as f:
        json.dump(data, f, indent=2)

FLOWS = load_data()

@app.route("/flow/<flow_id>")
def get_flow(flow_id):
    return jsonify(FLOWS.get(flow_id, {"nodes": [], "edges": []}))

@app.route("/save/<flow_id>", methods=["POST"])
def save_flow(flow_id):
    data = request.json

    # 🔥 normalizare nodes
    nodes = []
    for n in data.get("nodes", []):
        nodes.append({
            "id": n["id"],
            "label": n.get("data", {}).get("label", "Unnamed"),
            "position": n.get("position", {"x": 0, "y": 0}),
            "child": n.get("data", {}).get("child")
        })

    edges = data.get("edges", [])
    for e in data.get("edges", []):
        edges.append({
            "id": e.get("id"),
            "source": e["source"],
            "target": e["target"]
        })
    FLOWS[flow_id] = {
        "nodes": nodes,
        "edges": edges
    }

    save_data(FLOWS)
    return {"status": "saved"}

if __name__ == "__main__":
    app.run(debug=True)