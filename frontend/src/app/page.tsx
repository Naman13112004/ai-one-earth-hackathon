import Link from 'next/link';
import { ArrowRight, Map, Activity, ShieldCheck } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-hero flex flex-col font-sans">
      {/* Navbar */}
      <header className="w-full py-6 px-8 flex justify-between items-center bg-white/40 backdrop-blur-md border-b border-white/20 fixed top-0 z-50">
        <div className="flex items-center gap-2">
          <Activity className="h-8 w-8 text-blue-600" />
          <span className="text-xl font-bold tracking-tight text-slate-800">SmartTraffic</span>
        </div>
        <nav className="hidden md:flex gap-8 text-sm font-medium text-slate-700">
          <Link href="#features" className="hover:text-blue-600 transition-colors">Features</Link>
          <Link href="#how-it-works" className="hover:text-blue-600 transition-colors">How it Works</Link>
          <Link href="#about" className="hover:text-blue-600 transition-colors">About</Link>
        </nav>
        <div className="flex items-center gap-4">
          <Link href="/app" className="hidden md:block text-sm font-medium text-slate-700 hover:text-blue-600 transition-colors">Login</Link>
          <Link href="/app" className="bg-blue-600 hover:bg-blue-600/90 text-white px-5 py-2.5 rounded-full text-sm font-medium transition-all shadow-md shadow-blue-600/20 flex items-center gap-2">
            Get Started <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center pt-32 px-6 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/60 border border-white/40 text-xs font-semibold text-slate-700 mb-8 backdrop-blur-sm">
          <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
          AI-POWERED MOBILITY
        </div>
        
        <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 tracking-tight max-w-4xl leading-tight mb-6">
          Master urban mobility.<br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-emerald-500">
            Prove your route and save time.
          </span>
        </h1>
        
        <p className="text-lg md:text-xl text-slate-600 max-w-2xl mb-10 leading-relaxed font-medium">
          Step into the premier AI traffic optimization environment — faithfully mirroring real-world congestion with unmatched predictive accuracy.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 mb-20">
          <Link href="/app" className="bg-blue-600 hover:bg-blue-600/90 text-white px-8 py-4 rounded-full text-base font-semibold transition-all shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 hover:scale-105 active:scale-95">
            Launch Platform
          </Link>
          <Link href="#about" className="bg-white/70 hover:bg-white text-slate-800 border border-slate-200 px-8 py-4 rounded-full text-base font-semibold transition-all backdrop-blur-sm flex items-center justify-center gap-2 hover:scale-105 active:scale-95">
            See the Science <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Quote Card */}
        <div className="w-full max-w-4xl glass-card rounded-2xl p-8 md:p-12 text-left relative overflow-hidden mb-20">
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <ShieldCheck className="w-32 h-32 text-blue-600" />
          </div>
          <span className="text-xs font-bold text-slate-400 tracking-wider uppercase mb-4 block">About Us</span>
          <p className="text-2xl md:text-3xl text-slate-800 font-medium leading-relaxed relative z-10 w-full md:w-5/6">
            <span className="font-bold">SmartTraffic</span> is built by AI routing experts to shape efficient commuters through realistic simulation, sustainable habits, and a true-to-life bridge to emission-free performance.
          </p>
        </div>

        {/* Partners */}
        <div className="w-full max-w-4xl border-t border-white/30 pt-8 pb-20">
          <span className="text-xs font-bold text-slate-500 tracking-wider uppercase mb-6 block text-center">Our Trusted Datasets</span>
          <div className="flex flex-wrap justify-center items-center gap-8 md:gap-16 opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
            <div className="flex items-center gap-2 font-bold text-xl text-slate-800"><Map className="w-6 h-6"/> OpenStreetMap</div>
            <div className="font-bold text-xl text-slate-800 tracking-tighter">Leaflet.js</div>
            <div className="flex items-center gap-2 font-bold text-xl text-slate-800">Scikit-<span className="text-blue-600 italic">Learn</span></div>
            <div className="font-bold text-xl text-slate-800 tracking-widest uppercase">NetworkX</div>
          </div>
        </div>

        {/* Features Section */}
        <section id="features" className="w-full py-24 bg-white/40 border-y border-white/20 px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <span className="text-blue-600 font-semibold tracking-wider uppercase text-sm mb-2 block">Core Capabilities</span>
              <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">Built for Urban Optimization</h2>
              <p className="text-lg text-slate-600 max-w-2xl mx-auto">Experience next-generation traffic routing powered by artificial intelligence and real-time simulations.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                { title: "Predictive AI Routing", desc: "Our Random Forest models anticipate congestion before it happens based on historical temporal data.", icon: "🧠" },
                { title: "Eco-Friendly Paths", desc: "Reduce your carbon footprint. We calculate routes that minimize stop-and-go traffic to lower emissions.", icon: "🌱" },
                { title: "Dynamic Simulation", desc: "A live-refreshing simulated environment mirroring real-world rush hours and accidents.", icon: "🔄" }
              ].map((f, i) => (
                <div key={i} className="glass-card p-8 rounded-2xl text-left hover:-translate-y-1 transition-transform">
                  <div className="text-4xl mb-6">{f.icon}</div>
                  <h3 className="text-xl font-bold text-slate-800 mb-3">{f.title}</h3>
                  <p className="text-slate-600 leading-relaxed">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="w-full py-24 px-6">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-16">
              <span className="text-emerald-600 font-semibold tracking-wider uppercase text-sm mb-2 block">The Process</span>
              <h2 className="text-4xl font-bold text-slate-900">How SmartTraffic Works</h2>
            </div>
            
            <div className="space-y-12 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-300 before:to-transparent">
              {[
                { step: "01", title: "Select Destination", desc: "Click anywhere on our interactive map to set your origin and destination points globally." },
                { step: "02", title: "AI Computation", desc: "Our backend fetches the current map graph and applies our trained scikit-learn congestion model." },
                { step: "03", title: "Optimal Route Suggested", desc: "We present you with the fastest and most eco-friendly routes, balancing speed and sustainability." }
              ].map((s, i) => (
                <div key={i} className={`relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active`}>
                  <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-white bg-blue-600 text-white font-bold text-sm shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                    {s.step}
                  </div>
                  <div className="w-[calc(100%-4rem)] md:w-[calc(50%-3rem)] glass-card p-6 rounded-2xl text-left">
                    <h3 className="text-lg font-bold text-slate-800 mb-2">{s.title}</h3>
                    <p className="text-slate-600">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="w-full bg-white/50 border-t border-white/20 py-8 text-center text-slate-500 text-sm backdrop-blur-md">
        <p>&copy; {new Date().getFullYear()} SmartTraffic. Designed for the AI One Earth Hackathon.</p>
      </footer>
    </div>
  );
}
