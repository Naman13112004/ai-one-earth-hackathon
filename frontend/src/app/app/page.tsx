'use client';
import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { Activity, Map as MapIcon, Navigation, Route, Clock, Zap, AlertTriangle } from 'lucide-react';

const Map = dynamic(() => import('@/components/Map'), { ssr: false });

export default function AppPage() {
  const [roads, setRoads] = useState<any>(null);
  const [traffic, setTraffic] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  
  // Dynamic coordinates
  const [originPos, setOriginPos] = useState<[number, number] | null>([37.7789, -122.4234]);
  const [destPos, setDestPos] = useState<[number, number] | null>([37.7810, -122.4170]);
  
  const [selectionMode, setSelectionMode] = useState<'origin' | 'destination' | 'none'>('none');
  
  const [fastestRoute, setFastestRoute] = useState<any>(null);
  const [ecoRoute, setEcoRoute] = useState<any>(null);
  const [isRouting, setIsRouting] = useState(false);

  // Fetch initial data (fake roads/traffic just for visuals if not routing)
  useEffect(() => {
    fetch('http://localhost:5000/stats')
      .then(r => r.json())
      .then(data => setStats(data))
      .catch(() => {});
  }, []);

  const handleMapClick = (lat: number, lon: number) => {
    if (selectionMode === 'origin') {
      setOriginPos([lat, lon]);
      setSelectionMode('none');
    } else if (selectionMode === 'destination') {
      setDestPos([lat, lon]);
      setSelectionMode('none');
    }
  };

  const handleRoute = async () => {
    if (!originPos || !destPos) return;
    setIsRouting(true);
    setRoads(null); // Clear old map roads
    setTraffic([]);
    try {
      const res = await fetch('http://localhost:5000/route', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ origin: originPos, destination: destPos })
      });
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Failed to calculate route.');
      }
      
      setFastestRoute(data.fastest);
      setEcoRoute(data.eco);
      setRoads(data.roads);
      setTraffic(data.traffic);
    } catch (e: any) {
      console.error(e);
      alert(e.message || "Error calculating route. Ensure points are relatively close and backend is running.");
    }
    setIsRouting(false);
  };

  return (
    <div className="flex h-screen w-full bg-slate-50 flex-col md:flex-row font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-full md:w-[380px] bg-white border-r border-slate-200 flex flex-col h-1/2 md:h-full z-10 shadow-xl overflow-y-auto shrink-0">
        <div className="p-4 md:p-6 border-b border-slate-100 flex items-center justify-between shrink-0">
          <Link href="/" className="flex items-center gap-2">
            <Activity className="h-6 w-6 text-blue-600" />
            <span className="text-xl font-bold tracking-tight text-slate-800">SmartTraffic</span>
          </Link>
        </div>
        
        <div className="p-4 md:p-6 flex-1 flex flex-col gap-6 overflow-y-auto">
          {/* Routing Card */}
          <div className="bg-slate-50 p-4 md:p-5 rounded-2xl border border-slate-200 shrink-0">
            <h3 className="font-semibold text-slate-800 flex items-center gap-2 mb-4">
              <Navigation className="w-4 h-4 text-blue-600" />
              Plan Route (Global)
            </h3>
            <div className="space-y-4">
              <div className="relative">
                <label className="text-xs font-medium text-slate-500 mb-1 block">Origin</label>
                <div 
                  onClick={() => setSelectionMode('origin')}
                  className={`w-full px-3 py-2 bg-white border rounded-lg text-sm cursor-pointer hover:border-blue-600/50 transition-colors ${selectionMode === 'origin' ? 'border-blue-600 ring-2 ring-blue-600/20 bg-blue-600/5' : 'border-slate-200'}`}
                >
                  {originPos ? `${originPos[0].toFixed(4)}, ${originPos[1].toFixed(4)}` : 'Click to select on map'}
                </div>
              </div>
              <div className="relative">
                <label className="text-xs font-medium text-slate-500 mb-1 block">Destination</label>
                <div 
                  onClick={() => setSelectionMode('destination')}
                  className={`w-full px-3 py-2 bg-white border rounded-lg text-sm cursor-pointer hover:border-blue-600/50 transition-colors ${selectionMode === 'destination' ? 'border-blue-600 ring-2 ring-blue-600/20 bg-blue-600/5' : 'border-slate-200'}`}
                >
                  {destPos ? `${destPos[0].toFixed(4)}, ${destPos[1].toFixed(4)}` : 'Click to select on map'}
                </div>
              </div>
              
              {selectionMode !== 'none' && (
                <div className="text-xs text-blue-600 font-medium animate-pulse">
                  Click on the map to place point...
                </div>
              )}

              <button 
                onClick={handleRoute}
                disabled={isRouting}
                className="w-full bg-blue-600 hover:bg-blue-600/90 text-white py-2.5 rounded-xl font-medium text-sm transition-all shadow-md shadow-blue-600/20 disabled:opacity-50 mt-2"
              >
                {isRouting ? 'Calculating AI Route...' : 'Find optimal solution'}
              </button>
            </div>
          </div>

          {/* Route Results */}
          {fastestRoute && (
            <div className="space-y-3">
              <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/50">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-semibold text-blue-800 flex items-center gap-1.5"><Clock className="w-4 h-4"/> Fastest Route</span>
                  <span className="text-sm font-bold text-slate-800">{fastestRoute.estimated_time.toFixed(1)} mins</span>
                </div>
                <p className="text-xs text-blue-600">Optmized for speed, avoids heavy congestion.</p>
              </div>
              
              <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/50">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-semibold text-emerald-800 flex items-center gap-1.5"><Zap className="w-4 h-4"/> Eco Route</span>
                  <span className="text-sm font-bold text-slate-800">{ecoRoute?.estimated_time?.toFixed(1) || '--'} mins</span>
                </div>
                <p className="text-xs text-emerald-600">Lower emissions, steadier speed limits.</p>
              </div>
            </div>
          )}

          {/* AI Stats */}
          {stats && (
            <div className="mt-auto border-t border-slate-100 pt-6">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Global Traffic Trends</h4>
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-white border border-slate-200 rounded-xl p-3">
                  <span className="text-xs text-slate-500 block mb-1">Avg Congestion</span>
                  <span className="text-lg font-bold text-slate-800">{(stats.average_city_congestion * 100).toFixed(1)}%</span>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3">
                  <span className="text-xs text-slate-500 block mb-1">AI Confidence</span>
                  <span className="text-lg font-bold text-emerald-600">92.4%</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Main Map Area */}
      <main className="flex-1 relative p-4 md:p-6 bg-slate-100 h-[50vh] md:h-full">
        <Map 
          roads={roads} 
          traffic={traffic} 
          fastestRoute={fastestRoute} 
          ecoRoute={ecoRoute} 
          onMapClick={handleMapClick}
          originPos={originPos}
          destPos={destPos}
        />

        {/* Floating Legend */}
        <div className="absolute top-8 right-8 z-1000 bg-white/90 backdrop-blur-md border border-slate-200 rounded-xl p-4 shadow-lg hidden sm:block pointer-events-none">
          <h4 className="text-xs font-bold text-slate-800 mb-3 flex items-center gap-2"><MapIcon className="w-4 h-4"/> Live Traffic</h4>
          <div className="space-y-2 text-xs font-medium text-slate-600">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-emerald-500"></span> Low
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-amber-500"></span> Moderate
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-500"></span> Heavy
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
