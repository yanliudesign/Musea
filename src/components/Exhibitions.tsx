import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, ArrowRight, MapPin, Calendar, Filter, Search } from 'lucide-react';

interface Exhibition {
  id: string;
  title: string;
  location: string;
  dates: string;
  status: 'Current' | 'Upcoming' | 'Past';
  image: string;
  description: string;
  category: string;
}

const exhibitions: Exhibition[] = [
  {
    id: '1',
    title: 'Echoes of the Void',
    location: 'Tate Modern, London',
    dates: 'Oct 2024 - Jan 2025',
    status: 'Current',
    category: 'Installation',
    image: 'https://images.unsplash.com/photo-1492037766660-2a56f9eb3fcb?auto=format&fit=crop&q=80&w=1200',
    description: 'An immersive installation exploring the intersection of light, sound, and architectural space.'
  },
  {
    id: '2',
    title: 'Silicon Souls',
    location: 'MoMA, New York',
    dates: 'Nov 2024 - Mar 2025',
    status: 'Upcoming',
    category: 'Digital Art',
    image: 'https://picsum.photos/seed/moma-exhibition/1200/800',
    description: 'A groundbreaking survey of generative art and the evolution of artificial creativity.'
  },
  {
    id: '3',
    title: 'The Renaissance Reimagined',
    location: 'Uffizi Gallery, Florence',
    dates: 'Sep 2024 - Dec 2024',
    status: 'Current',
    category: 'Classical',
    image: 'https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&q=80&w=1200',
    description: 'Digital restorations of forgotten masterpieces, bringing 15th-century color back to life.'
  },
  {
    id: '4',
    title: 'Ancient Echoes',
    location: 'Louvre, Paris',
    dates: 'Jun 2024 - Aug 2024',
    status: 'Past',
    category: 'Archaeology',
    image: 'https://images.unsplash.com/photo-1561839561-b13bcfe95249?auto=format&fit=crop&q=80&w=1200',
    description: 'A journey through the lost civilizations of the Mediterranean, featuring newly excavated artifacts.'
  },
  {
    id: '5',
    title: 'Cybernetic Landscapes',
    location: 'Centre Pompidou, Paris',
    dates: 'Dec 2024 - Feb 2025',
    status: 'Upcoming',
    category: 'Media Art',
    image: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&q=80&w=1200',
    description: 'Exploring the boundary between organic nature and synthetic environments through large-scale projections.'
  },
  {
    id: '6',
    title: 'The Alchemist\'s Studio',
    location: 'Prado Museum, Madrid',
    dates: 'Oct 2024 - Jan 2025',
    status: 'Current',
    category: 'Historical',
    image: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&q=80&w=1200',
    description: 'A rare look into the secret workshops of 17th-century masters and their experimental techniques.'
  }
];

interface ExhibitionsProps {
  onBack: () => void;
}

export function Exhibitions({ onBack }: ExhibitionsProps) {
  const [filter, setFilter] = useState<'All' | 'Current' | 'Upcoming' | 'Past'>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredExhibitions = exhibitions.filter(ex => {
    const matchesFilter = filter === 'All' || ex.status === filter;
    const matchesSearch = ex.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          ex.location.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const featuredExhibition = exhibitions[0];

  return (
    <div className="min-h-screen bg-black text-white selection:bg-white selection:text-black">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 px-8 py-8 flex justify-between items-center mix-blend-difference">
        <button 
          onClick={onBack}
          className="flex items-center gap-3 text-zinc-400 hover:text-white transition-colors group"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          <span className="text-[10px] uppercase tracking-[0.4em] font-medium">Return to Atlas</span>
        </button>
        <div className="text-right">
          <p className="text-[10px] uppercase tracking-[0.5em] text-zinc-500">Global Program</p>
          <p className="text-xs font-serif italic">2024-2025 Season</p>
        </div>
      </header>

      {/* Featured Section */}
      <section className="relative h-screen overflow-hidden">
        <div className="absolute inset-0">
          <img 
            src={featuredExhibition.image} 
            alt={featuredExhibition.title}
            className="w-full h-full object-cover opacity-40 scale-105"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
        </div>

        <div className="relative h-full flex flex-col justify-end px-8 md:px-24 pb-24 max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-8"
          >
            <div className="space-y-2">
              <span className="text-[10px] uppercase tracking-[0.6em] text-emerald-500 font-bold">Featured Exhibition</span>
              <h1 className="text-[10vw] md:text-[8vw] font-serif italic leading-[0.9] tracking-tighter">
                {featuredExhibition.title}
              </h1>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 items-end">
              <div className="md:col-span-2 space-y-6">
                <p className="text-xl md:text-2xl text-zinc-300 font-light leading-relaxed max-w-2xl">
                  {featuredExhibition.description}
                </p>
                <div className="flex flex-wrap gap-8 text-[10px] uppercase tracking-[0.3em] text-zinc-500">
                  <div className="flex items-center gap-3">
                    <MapPin size={14} className="text-zinc-700" />
                    <span>{featuredExhibition.location}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Calendar size={14} className="text-zinc-700" />
                    <span>{featuredExhibition.dates}</span>
                  </div>
                </div>
              </div>
              <div className="flex justify-end">
                <button className="w-32 h-32 rounded-full border border-white/20 flex items-center justify-center group hover:bg-white hover:text-black transition-all duration-500">
                  <span className="text-[10px] uppercase tracking-widest font-bold">Explore</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-4">
          <div className="w-px h-12 bg-white/20" />
          <span className="text-[8px] uppercase tracking-[0.5em] text-zinc-600">Scroll Archive</span>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <div className="sticky top-0 z-40 bg-black/80 backdrop-blur-xl border-b border-white/5 px-8 py-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-8 overflow-x-auto pb-2 md:pb-0 no-scrollbar w-full md:w-auto">
            {['All', 'Current', 'Upcoming', 'Past'].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f as any)}
                className={`text-[10px] uppercase tracking-[0.4em] font-bold transition-all whitespace-nowrap ${
                  filter === f ? 'text-white' : 'text-zinc-600 hover:text-zinc-400'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-80">
            <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600" />
            <input 
              type="text"
              placeholder="Search Program..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-zinc-900/50 border border-zinc-800 rounded-full py-2.5 px-12 text-[10px] uppercase tracking-widest text-white placeholder:text-zinc-700 focus:outline-none focus:border-white/20 transition-all"
            />
          </div>
        </div>
      </div>

      {/* Grid Section */}
      <main className="max-w-7xl mx-auto px-8 py-32">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
          <AnimatePresence mode="popLayout">
            {filteredExhibitions.map((ex, index) => (
              <motion.div
                layout
                key={ex.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="group space-y-6"
              >
                <div className="relative aspect-[3/4] overflow-hidden bg-zinc-900">
                  <img 
                    src={ex.image} 
                    alt={ex.title}
                    className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition-all duration-1000 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-6 left-6">
                    <span className={`px-3 py-1 text-[8px] uppercase tracking-widest font-bold backdrop-blur-md border ${
                      ex.status === 'Current' ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400' :
                      ex.status === 'Upcoming' ? 'bg-amber-500/10 border-amber-500/50 text-amber-400' :
                      'bg-zinc-500/10 border-zinc-500/50 text-zinc-400'
                    }`}>
                      {ex.status}
                    </span>
                  </div>
                  <div className="absolute inset-0 border border-white/5 pointer-events-none" />
                </div>

                <div className="space-y-4">
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase tracking-[0.3em] text-zinc-600 font-bold">{ex.category}</p>
                    <h2 className="text-2xl font-serif italic text-white group-hover:text-zinc-300 transition-colors">
                      {ex.title}
                    </h2>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-zinc-500">
                      <MapPin size={10} />
                      <span className="text-[9px] uppercase tracking-widest">{ex.location}</span>
                    </div>
                    <div className="flex items-center gap-2 text-zinc-500">
                      <Calendar size={10} />
                      <span className="text-[9px] uppercase tracking-widest">{ex.dates}</span>
                    </div>
                  </div>

                  <button className="flex items-center gap-3 text-white group/btn pt-2">
                    <span className="text-[9px] uppercase tracking-[0.4em] font-bold border-b border-white/10 pb-1 group-hover/btn:border-white transition-colors">
                      View Entry
                    </span>
                    <ArrowRight size={12} className="group-hover/btn:translate-x-2 transition-transform" />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {filteredExhibitions.length === 0 && (
          <div className="py-32 text-center space-y-4">
            <p className="text-zinc-600 uppercase tracking-[0.5em] text-xs italic">No matching archives found</p>
            <button 
              onClick={() => { setFilter('All'); setSearchQuery(''); }}
              className="text-[10px] uppercase tracking-widest text-white border-b border-white/20 pb-1 hover:border-white transition-colors"
            >
              Reset Filters
            </button>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="px-8 py-32 border-t border-white/5 bg-zinc-950">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-16">
          <div className="md:col-span-2 space-y-8">
            <h3 className="font-serif italic text-4xl">Musea Archive</h3>
            <p className="text-sm text-zinc-500 leading-relaxed uppercase tracking-widest max-w-md">
              A global program dedicated to the preservation and exhibition of spatial memories and cultural evolution.
            </p>
            <div className="flex gap-6">
              <div className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center hover:border-white transition-colors cursor-pointer group">
                <span className="text-[10px] group-hover:scale-110 transition-transform">IG</span>
              </div>
              <div className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center hover:border-white transition-colors cursor-pointer group">
                <span className="text-[10px] group-hover:scale-110 transition-transform">TW</span>
              </div>
              <div className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center hover:border-white transition-colors cursor-pointer group">
                <span className="text-[10px] group-hover:scale-110 transition-transform">VM</span>
              </div>
            </div>
          </div>
          
          <div className="space-y-6">
            <h3 className="text-[10px] uppercase tracking-[0.4em] text-zinc-600 font-bold">Program</h3>
            <ul className="text-[10px] uppercase tracking-widest text-zinc-400 space-y-4">
              <li className="hover:text-white cursor-pointer transition-colors">Current Season</li>
              <li className="hover:text-white cursor-pointer transition-colors">Upcoming Archives</li>
              <li className="hover:text-white cursor-pointer transition-colors">Past Exhibitions</li>
              <li className="hover:text-white cursor-pointer transition-colors">Artist Index</li>
            </ul>
          </div>

          <div className="space-y-6">
            <h3 className="text-[10px] uppercase tracking-[0.4em] text-zinc-600 font-bold">Inquiries</h3>
            <ul className="text-[10px] uppercase tracking-widest text-zinc-400 space-y-4">
              <li className="hover:text-white cursor-pointer transition-colors">Press Kit</li>
              <li className="hover:text-white cursor-pointer transition-colors">Curatorial</li>
              <li className="hover:text-white cursor-pointer transition-colors">Submissions</li>
              <li className="hover:text-white cursor-pointer transition-colors">Contact</li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-32 flex flex-col md:flex-row justify-between items-center gap-8">
          <p className="text-[9px] uppercase tracking-[0.5em] text-zinc-700">
            © 2024 Musea Archive // Established in the Digital Void
          </p>
          <div className="flex gap-8 text-[9px] uppercase tracking-[0.3em] text-zinc-700">
            <span className="hover:text-zinc-500 cursor-pointer transition-colors">Privacy</span>
            <span className="hover:text-zinc-500 cursor-pointer transition-colors">Terms</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
