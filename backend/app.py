from flask import Flask, jsonify, request
from flask_cors import CORS
import pickle
import numpy as np
import random
import time
from routing_dynamic import DynamicTrafficGraph

app = Flask(__name__)
CORS(app)

# We will instantiate a new graph per request for true dynamic global routing.
# (In production, this should be cached or queued)

# Try to load model
model = None
try:
    with open('models/traffic_model.pkl', 'rb') as f:
        model = pickle.load(f)
except FileNotFoundError:
    print("Warning: Model not found. Will use mock predictions.")

def generate_dynamic_traffic(graph):
    current_traffic = {}
    features_batch = []
    edges_list = []
    
    current_hour = time.localtime().tm_hour
    day_of_week = time.localtime().tm_wday
    
    for u, v, k, data in graph.G.edges(keys=True, data=True):
        edges_list.append((u, v, k))
        # mock features for the ML model
        road_type = random.choice([0, 1, 2])
        hist_speed = data.get('maxspeed', 30)
        if isinstance(hist_speed, list): hist_speed = float(hist_speed[0])
        elif isinstance(hist_speed, str): hist_speed = float(''.join(c for c in hist_speed if c.isdigit()) or 30)
        neighbor = random.uniform(0, 0.5)
        features_batch.append([current_hour, day_of_week, road_type, hist_speed, neighbor])
        
    if model and len(features_batch) > 0:
        preds = model.predict(np.array(features_batch))
        for i, edge in enumerate(edges_list):
            # edge is (u, v, k), we just hash by (u, v) for simplicity
            current_traffic[(edge[0], edge[1])] = float(preds[i])
    else:
        for edge in edges_list:
            current_traffic[(edge[0], edge[1])] = random.uniform(0, 1)

    graph.update_edge_weights(current_traffic)
    return current_traffic

# Stats are now global placeholders since there's no single city graph
@app.route('/stats', methods=['GET'])
def get_stats():
    return jsonify({
        "average_city_congestion": random.uniform(0.2, 0.6),
        "bottlenecks": [{"edge": "Dynamic Point A-B", "score": random.uniform(0.7, 0.9)}],
        "trend": random.choice(["increasing", "decreasing"])
    })

@app.route('/route', methods=['POST'])
def get_route():
    data = request.json
    origin = data.get('origin') # [lat, lon]
    destination = data.get('destination') # [lat, lon]
    
    if not origin or not destination:
        return jsonify({"error": "Invalid origin or destination"}), 400
        
    graph = DynamicTrafficGraph()
    try:
        graph.load_graph_for_points(origin, destination)
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
        
    orig_node = graph.get_nearest_node(origin[0], origin[1])
    dest_node = graph.get_nearest_node(destination[0], destination[1])
    
    if orig_node is None or dest_node is None:
        return jsonify({"error": "Failed to map origin/destination to nearby roads."}), 400
    
    # Generate traffic
    current_traffic = generate_dynamic_traffic(graph)
        
    fastest_path, travel_time = graph.find_fastest_route(orig_node, dest_node)
    eco_path, eco_travel_time = graph.find_eco_route(orig_node, dest_node)
    
    # Map to coordinates for paths
    fastest_coords = [[graph.G.nodes[n]['y'], graph.G.nodes[n]['x']] for n in fastest_path] if fastest_path else []
    eco_coords = [[graph.G.nodes[n]['y'], graph.G.nodes[n]['x']] for n in eco_path] if eco_path else []
    
    # Construct road network for rendering on Map
    features = []
    traffic_data = []
    
    for u, v, k, data in graph.G.edges(keys=True, data=True):
        if 'geometry' in data:
            coordsList = [[lon, lat] for lon, lat in data['geometry'].coords]
        else:
            coordsList = [
                [graph.G.nodes[u]['x'], graph.G.nodes[u]['y']],
                [graph.G.nodes[v]['x'], graph.G.nodes[v]['y']]
            ]
            
        score = current_traffic.get((u, v), 0.1)
        edge_id = f"dyn_{u}_{v}"
        
        feature = {
            "type": "Feature",
            "properties": {"id": edge_id},
            "geometry": {
                "type": "LineString",
                "coordinates": coordsList # GeoJSON requires [lon, lat]
            }
        }
        features.append(feature)
        traffic_data.append({
            "edge": edge_id,
            "congestion_score": score,
            "confidence": 0.85 + random.uniform(0, 0.1)
        })

    roads_geojson = {
        "type": "FeatureCollection",
        "features": features
    }
    
    return jsonify({
        "fastest": {
            "path": fastest_path,
            "coordinates": fastest_coords, # [lat, lon]
            "estimated_time": travel_time
        },
        "eco": {
            "path": eco_path,
            "coordinates": eco_coords, # [lat, lon]
            "estimated_time": eco_travel_time
        },
        "roads": roads_geojson,
        "traffic": traffic_data
    })

if __name__ == '__main__':
    app.run(debug=True, port=5000)
