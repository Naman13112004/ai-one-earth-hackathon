# SmartTraffic

![SmartTraffic Banner Preview](frontend/public/favicon.ico) *(Replace with actual banner if available)*

**SmartTraffic** is a full AI-powered prototype web application designed to optimize urban mobility in alignment with UN SDG 11 (Sustainable Cities and Communities). By leveraging open map data and machine learning, SmartTraffic predicts traffic congestion and computes the most efficient, eco-friendly routes, ultimately reducing commute times and vehicle emissions.

## 🌍 Problem Statement & SDG Alignment
Urban congestion is a growing crisis that contributes to significant economic loss, increased stress, and environmental degradation. SmartTraffic directly addresses **UN Sustainable Development Goal 11 (Sustainable Cities and Communities)** by providing intelligent routing solutions that divert traffic from bottlenecks, thereby lowering idle emissions and improving the overall quality of urban life.

## 🚀 Features
- **Global Dynamic Routing:** Click anywhere in the world on the interactive Leaflet map to set your origin and destination.
- **AI Traffic Prediction:** Utilizes a `scikit-learn` Random Forest model to predict real-time congestion based on mocked geographical and temporal telemetry.
- **Dual Routing Engine:** Computes both the *Fastest Route* (optimized for speed) and the *Eco Route* (optimized for lower emissions and steady speeds) using NetworkX A* algorithms.
- **Robust Synthetic Fallback:** Built-in safeguards protect against external API rate limits (like OSMnx/Overpass) by dynamically generating synthetic road grids for seamless demonstrations anywhere.
- **Modern Glassmorphic UI:** A stunning, responsive Next.js frontend styled with Tailwind CSS v4 and shadcn/ui.

## 🛠️ Technology Stack
### Frontend
- **Framework:** Next.js 16 (React 19)
- **Styling:** Tailwind CSS v4, shadcn/ui components
- **Mapping:** `react-leaflet`, `leaflet`
- **Icons:** `lucide-react`

### Backend & AI
- **API Server:** Python Flask, `flask-cors`
- **Routing Engine:** `NetworkX`, `OSMnx`
- **Machine Learning:** `scikit-learn` (Random Forest Classifier for congestion prediction)
- **Data Processing:** `pandas`, `numpy`
- **Geospatial Processing:** `geopandas`, `shapely`

### External APIs & Data Sources
- **OpenStreetMap (OSM):** Road network topology and base map tiles.
- **Overpass API (via OSMnx):** Dynamic querying of global street networks.

## 📦 Project Structure
- `/frontend`: Next.js application containing the Landing Page and Map Dashboard (`/app`).
- `/backend`: Flask REST API serving dynamic routes and traffic telemetry (`app.py`, `routing_dynamic.py`).
- `/models`: Machine learning pipelines and the serialized training scripts (`train_model.py`, `traffic_model.pkl`).

## ⚙️ Setup & Execution Instructions

### Prerequisites
- Node.js (v18+)
- Python (3.9+)

### 1. Backend Setup
1. Open a terminal and navigate to the project root:
   ```bash
   cd ai-one-earth-hackathon
   ```
2. Create and activate a Python virtual environment:
   ```bash
   python -m venv venv
   # Windows:
   .\venv\Scripts\activate
   # Mac/Linux:
   source venv/bin/activate
   ```
3. Install the required Python dependencies:
   ```bash
   pip install flask flask-cors osmnx networkx scikit-learn pandas numpy geopandas shapely
   ```
4. Start the Flask server:
   ```bash
   python backend/app.py
   ```
   *(The backend runs on `http://localhost:5000`)*

### 2. Frontend Setup
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd ai-one-earth-hackathon/frontend
   ```
2. Install Node dependencies:
   ```bash
   npm install
   ```
3. Start the Next.js development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to `http://localhost:3000`. Click "Launch Dashboard" to view the map.

---

## 🤖 How We Use AI
SmartTraffic employs a **Random Forest Classifier** trained on temporal data (time of day, day of week) and geospatial context (road types, baseline speed limits). 

1. **Prediction:** When a route is queried, the Flask backend passes the road segment features to the pre-trained `scikit-learn` model.
2. **Dynamic Weights:** The AI predicts a "congestion multiplier" (ranging from low to heavy traffic).
3. **Optimized Pathfinding:** These AI-generated traffic weights dynamically adjust the edge costs in our `NetworkX` graph. The A* routing algorithm then calculates the optimal path that strictly avoids predicted traffic jams, ensuring the user gets the fastest and most eco-friendly route.
4. **Responsible AI:** We surface an "AI Confidence" metric directly in the UI, ensuring transparency in our algorithmic suggestions.

*Designed for the AI One Earth Hackathon.*
