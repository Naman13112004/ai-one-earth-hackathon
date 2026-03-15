import networkx as nx
import math

class TrafficGraph:
    def __init__(self):
        self.G = nx.DiGraph()
        self.nodes = {}
        self.edges = []
        self._build_fake_grid()
        
    def _build_fake_grid(self):
        # A simple 5x5 grid in San Francisco (roughly Market St to Mission)
        # We will create nodes and edges with base distances
        base_lat = 37.7749
        base_lon = -122.4194
        
        spacing = 0.002 # about 200 meters roughly
        
        # Add nodes
        for row in range(5):
            for col in range(5):
                node_id = f"n_{row}_{col}"
                lat = base_lat + (row * spacing)
                lon = base_lon + (col * spacing)
                self.G.add_node(node_id, pos=(lat, lon))
                self.nodes[node_id] = {"lat": lat, "lon": lon}
                
        # Add edges (undirected effectively by adding two directed edges)
        for row in range(5):
            for col in range(5):
                curr = f"n_{row}_{col}"
                # Right
                if col < 4:
                    right = f"n_{row}_{col+1}"
                    self.G.add_edge(curr, right, distance=1, base_time=1)
                    self.G.add_edge(right, curr, distance=1, base_time=1)
                    self.edges.append((curr, right))
                # Down
                if row < 4:
                    down = f"n_{row+1}_{col}"
                    self.G.add_edge(curr, down, distance=1, base_time=1)
                    self.G.add_edge(down, curr, distance=1, base_time=1)
                    self.edges.append((curr, down))

    def update_edge_weights(self, edge_congestions):
        # edge_congestions is a dict {(u, v): congestion_score}
        for (u, v, data) in self.G.edges(data=True):
            # Calculate dynamic weight (base_time * (1 + congestion * factor))
            # E.g., congestion of 1.0 makes it 5x slower
            congest = edge_congestions.get((u, v), 0.1)
            time_cost = data['base_time'] * (1 + (congest * 4))
            # Also keep track of eco_cost (heavy traffic = worse emissions)
            eco_cost = data['base_time'] * (1 + (congest * 10)) 
            
            self.G[u][v]['weight'] = time_cost
            self.G[u][v]['eco_weight'] = eco_cost
            
    def heuristic(self, u, v):
        (x1, y1) = self.G.nodes[u]['pos']
        (x2, y2) = self.G.nodes[v]['pos']
        return math.hypot(x2 - x1, y2 - y1) * 1000 # Rough heuristic
            
    def find_fastest_route(self, source, target):
        try:
            path = nx.astar_path(self.G, source, target, heuristic=self.heuristic, weight='weight')
            total_time = sum(self.G[path[i]][path[i+1]]['weight'] for i in range(len(path)-1))
            return path, total_time
        except nx.NetworkXNoPath:
            return [], -1
            
    def find_eco_route(self, source, target):
        try:
            path = nx.astar_path(self.G, source, target, heuristic=self.heuristic, weight='eco_weight')
            total_time = sum(self.G[path[i]][path[i+1]]['weight'] for i in range(len(path)-1))
            return path, total_time
        except nx.NetworkXNoPath:
            return [], -1
