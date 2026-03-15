import osmnx as ox
import networkx as nx
import math

ox.settings.log_console = True
ox.settings.use_cache = True

class DynamicTrafficGraph:
    def __init__(self):
        self.G = None
        
    def haversine(self, lat1, lon1, lat2, lon2):
        R = 6371 # km
        dLat = math.radians(lat2 - lat1)
        dLon = math.radians(lon2 - lon1)
        lat1 = math.radians(lat1)
        lat2 = math.radians(lat2)
        
        a = math.sin(dLat/2) * math.sin(dLat/2) + \
            math.sin(dLon/2) * math.sin(dLon/2) * math.cos(lat1) * math.cos(lat2) 
        c = 2 * math.atan2(math.sqrt(a), math.sqrt(1-a)) 
        d = R * c
        return d
    
    def _build_fallback_grid(self, lat1, lon1, lat2, lon2):
        print("Building fallback synthetic grid due to OSMnx timeout/error.")
        self.G = nx.MultiDiGraph()
        self.G.graph['crs'] = 'epsg:4326'
        # Create a tiny 5x5 grid around the center of the two points
        clat = (lat1 + lat2) / 2.0
        clon = (lon1 + lon2) / 2.0
        
        spacing = 0.003
        for row in range(5):
            for col in range(5):
                node_id = row * 5 + col
                lat = clat + ((row - 2) * spacing)
                lon = clon + ((col - 2) * spacing)
                self.G.add_node(node_id, y=lat, x=lon)
                
        for row in range(5):
            for col in range(5):
                curr = row * 5 + col
                if col < 4:
                    right = row * 5 + (col + 1)
                    self.G.add_edge(curr, right, 0, length=200, maxspeed=40, base_time=18)
                    self.G.add_edge(right, curr, 0, length=200, maxspeed=40, base_time=18)
                if row < 4:
                    down = (row + 1) * 5 + col
                    self.G.add_edge(curr, down, 0, length=200, maxspeed=40, base_time=18)
                    self.G.add_edge(down, curr, 0, length=200, maxspeed=40, base_time=18)
                    
        # Add the actual origin/destination nodes and link them to center
        self.G.add_node(9998, y=lat1, x=lon1)
        self.G.add_node(9999, y=lat2, x=lon2)
        # connect orig to center (node 12)
        self.G.add_edge(9998, 12, 0, length=500, maxspeed=40, base_time=45)
        # connect center to dest
        self.G.add_edge(12, 9999, 0, length=500, maxspeed=40, base_time=45)

    def load_graph_for_points(self, origin, destination):
        lat1, lon1 = origin
        lat2, lon2 = destination
        
        dist = self.haversine(lat1, lon1, lat2, lon2)
        if dist > 25:
            print(f"Warning: Distance {dist:.1f}km > 25km. Using fallback grid instead of fetching real OSMnx data.")
            self._build_fallback_grid(lat1, lon1, lat2, lon2)
            return
        
        margin = 0.005
        north = max(lat1, lat2) + margin
        south = min(lat1, lat2) - margin
        east = max(lon1, lon2) + margin
        west = min(lon1, lon2) - margin
        
        print(f"Fetching OSM graph for BBOX: N:{north}, S:{south}, E:{east}, W:{west}")
        
        try:
            ox.settings.requests_timeout = 5 # Very tight timeout for fast fallback
            self.G = ox.graph_from_bbox(bbox=(north, south, east, west), network_type='drive', simplify=True)
            print(f"Graph loaded: {len(self.G.nodes)} nodes, {len(self.G.edges)} edges")
        except Exception as e:
            print(f"OSMnx failed: {e}")
            self._build_fallback_grid(lat1, lon1, lat2, lon2)
            
        # Add base_time if missing
        for u, v, k, data in self.G.edges(keys=True, data=True):
            if 'length' not in data:
                data['length'] = 100
            if 'base_time' not in data:
                speed_kph = data.get('maxspeed', 30)
                if isinstance(speed_kph, list):
                    speed_kph = float(speed_kph[0])
                elif isinstance(speed_kph, str):
                    speed_kph = float(''.join(c for c in speed_kph if c.isdigit()) or 30)
                data['base_time'] = (data['length'] / 1000.0) / speed_kph * 3600
        
        return self.G
        
    def get_nearest_node(self, lat, lon):
        if self.G is None:
            return None
        return ox.distance.nearest_nodes(self.G, X=lon, Y=lat)
        
    def update_edge_weights(self, edge_congestions):
        if self.G is None:
            return
            
        for u, v, k, data in self.G.edges(keys=True, data=True):
            congest = edge_congestions.get((u, v), 0.1)
            time_cost = data['base_time'] * (1 + (congest * 5))
            eco_cost = data['base_time'] * (1 + (congest * 12)) 
            
            self.G[u][v][k]['weight'] = time_cost
            self.G[u][v][k]['eco_weight'] = eco_cost
            
    def heuristic(self, u, v):
        # A simple euclidean heuristic using lat/lon (rough estimate)
        y1, x1 = self.G.nodes[u]['y'], self.G.nodes[u]['x']
        y2, x2 = self.G.nodes[v]['y'], self.G.nodes[v]['x']
        return math.hypot(x2 - x1, y2 - y1) * 111000 # convert degrees to meters roughly
            
    def find_fastest_route(self, source, target):
        if self.G is None:
            return [], -1
        try:
            path = nx.astar_path(self.G, source, target, heuristic=self.heuristic, weight='weight')
            total_time = sum(self.G[path[i]][path[i+1]][0]['weight'] for i in range(len(path)-1))
            return path, total_time / 60.0 # return minutes
        except nx.NetworkXNoPath:
            return [], -1
            
    def find_eco_route(self, source, target):
        if self.G is None:
            return [], -1
        try:
            path = nx.astar_path(self.G, source, target, heuristic=self.heuristic, weight='eco_weight')
            # Calculate actual time for the eco route
            total_time = sum(self.G[path[i]][path[i+1]][0]['weight'] for i in range(len(path)-1))
            return path, total_time / 60.0 # return minutes
        except nx.NetworkXNoPath:
            return [], -1
