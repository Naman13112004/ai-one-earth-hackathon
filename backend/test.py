from routing_dynamic import DynamicTrafficGraph
import time

graph = DynamicTrafficGraph()
origin = [37.7815, -122.4118]
destination = [37.7830, -122.4100]

print("Starting to load graph...")
start_time = time.time()
graph.load_graph_for_points(origin, destination)
end_time = time.time()
print(f"Graph loaded in {end_time - start_time:.2f} seconds.")
