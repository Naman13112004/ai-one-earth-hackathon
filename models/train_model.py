import os
import pickle
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error

def create_synthetic_data(num_samples=5000):
    np.random.seed(42)
    # Features: time_of_day (0-23), day_of_week (0-6), road_type (0=local, 1=arterial, 2=highway)
    # historical_speed (mph), neighbor_congestion (0-1)
    
    time_of_day = np.random.randint(0, 24, num_samples)
    day_of_week = np.random.randint(0, 7, num_samples)
    road_type = np.random.randint(0, 3, num_samples)
    historical_speed = np.random.uniform(10, 65, num_samples)
    neighbor_congestion = np.random.uniform(0, 1, num_samples)
    
    # Target label: congestion_score (0-1, where 1 is highest congestion)
    # High congestion during rush hours (8-10, 16-18) on weekdays
    is_rush_hour = ((time_of_day >= 8) & (time_of_day <= 10)) | ((time_of_day >= 16) & (time_of_day <= 18))
    is_weekday = day_of_week < 5
    
    base_congestion = 0.2
    
    rush_hour_factor = np.where(is_rush_hour & is_weekday, 0.4, 0.0)
    # Highways get more congested during rush hour, local roads less so
    type_factor = np.where(road_type == 2, 0.2, np.where(road_type == 1, 0.1, 0.0))
    # Historical speed correlation (slower speed -> usually more congested)
    speed_factor = (65 - historical_speed) / 100.0
    neighbor_factor = neighbor_congestion * 0.2
    
    congestion_score = base_congestion + rush_hour_factor + type_factor + speed_factor + neighbor_factor
    
    # Add some noise
    congestion_score += np.random.normal(0, 0.05, num_samples)
    
    # Clip to 0-1
    congestion_score = np.clip(congestion_score, 0, 1)
    
    df = pd.DataFrame({
        'time_of_day': time_of_day,
        'day_of_week': day_of_week,
        'road_type': road_type,
        'historical_speed': historical_speed,
        'neighbor_congestion': neighbor_congestion,
        'congestion_score': congestion_score
    })
    
    return df

def train():
    df = create_synthetic_data(10000)
    X = df[['time_of_day', 'day_of_week', 'road_type', 'historical_speed', 'neighbor_congestion']]
    y = df['congestion_score']
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    model = RandomForestRegressor(n_estimators=50, max_depth=10, random_state=42)
    model.fit(X_train, y_train)
    
    predictions = model.predict(X_test)
    rmse = np.sqrt(mean_squared_error(y_test, predictions))
    print(f"Model trained. RMSE: {rmse:.4f}")
    
    # Save the model
    os.makedirs('models', exist_ok=True)
    with open('models/traffic_model.pkl', 'wb') as f:
        pickle.dump(model, f)
    print("Model saved to models/traffic_model.pkl")

if __name__ == "__main__":
    train()
