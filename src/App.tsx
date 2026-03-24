import React, { useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Atlas } from './components/Atlas';
import { MuseumDetail } from './components/MuseumDetail';
import { Journal } from './components/Journal';
import { Exhibitions } from './components/Exhibitions';
import { Museum, museums as initialMuseums } from './data/museums';
import { Menu, X, Search, Loader2, Globe, BookOpen } from 'lucide-react';
import { searchMuseum } from './services/geminiService';

export default function App() {
  const [allMuseums, setAllMuseums] = useState<Museum[]>(initialMuseums);
  const [selectedMuseum, setSelectedMuseum] = useState<Museum | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [focusCoords, setFocusCoords] = useState<[number, number] | undefined>(undefined);
  const [view, setView] = useState<'atlas' | 'journal' | 'exhibitions'>('atlas');

  const handleSelectMuseum = useCallback((museum: Museum) => {
    setSelectedMuseum(museum);
  }, []);

  const handleCloseDetail = useCallback(() => {
    setSelectedMuseum(null);
  }, []);

  const updateMuseum = useCallback((updatedMuseum: Museum) => {
    setAllMuseums(prev => prev.map(m => m.id === updatedMuseum.id ? updatedMuseum : m));
    setSelectedMuseum(updatedMuseum);
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim() || isSearching) return;

    setIsSearching(true);
    try {
      const result = await searchMuseum(searchQuery);
      if (result) {
        // Check if museum already exists (simple name match)
        const existingIndex = allMuseums.findIndex(m => 
          m.name.toLowerCase().includes(result.name.toLowerCase()) || 
          result.name.toLowerCase().includes(m.name.toLowerCase())
        );

        if (existingIndex !== -1) {
          const updatedMuseum = {
            ...allMuseums[existingIndex],
            coordinates: result.coordinates,
            mapsUrl: result.mapsUrl,
            city: result.city,
            country: result.country
          };
          const newMuseums = [...allMuseums];
          newMuseums[existingIndex] = updatedMuseum;
          setAllMuseums(newMuseums);
          setSelectedMuseum(updatedMuseum);
          setFocusCoords(result.coordinates);
        } else {
          const newMuseum: Museum = {
            id: `search-${Date.now()}`,
            name: result.name,
            city: result.city,
            country: result.country,
            coordinates: result.coordinates,
            dateVisited: new Date().toISOString().split('T')[0],
            notes: result.description,
            image: `https://picsum.photos/seed/${encodeURIComponent(result.name)}/800/600`,
            category: 'Art', // Default
            mapsUrl: result.mapsUrl
          };
          setAllMuseums(prev => [...prev, newMuseum]);
          setSelectedMuseum(newMuseum);
          setFocusCoords(result.coordinates);
        }
        setSearchQuery('');
      }
    } catch (error) {
      console.error("Search failed:", error);
    } finally {
      setIsSearching(false);
    }
  };

  const filteredMuseums = activeCategory 
    ? allMuseums.filter(m => m.category === activeCategory)
    : allMuseums;

  return (
    <div className="fixed inset-0 bg-[#0a0a0a] text-zinc-100 font-sans overflow-hidden">
      <AnimatePresence mode="wait">
        {view === 'journal' ? (
          <motion.div
            key="journal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full h-full"
          >
            <Journal onBack={() => setView('atlas')} />
          </motion.div>
        ) : view === 'exhibitions' ? (
          <motion.div
            key="exhibitions"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full h-full"
          >
            <Exhibitions onBack={() => setView('atlas')} />
          </motion.div>
        ) : (
          <motion.div 
            key="atlas"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full h-full"
          >
            {/* Debug Overlay - High Visibility */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[100] bg-white/5 px-4 py-1 rounded-full backdrop-blur-md border border-white/10">
              <span className="text-[10px] text-zinc-400 uppercase tracking-[0.3em] font-medium">
                Musea Archive System // Online
              </span>
            </div>

            {/* Main Atlas View */}
            <Atlas 
              onSelectMuseum={handleSelectMuseum} 
              selectedMuseumId={selectedMuseum?.id}
              museums={filteredMuseums}
              focusCoordinates={focusCoords}
            />

            {/* Search Bar */}
            <div className="absolute top-8 right-8 z-30 flex flex-col items-end gap-2">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] text-zinc-500 uppercase tracking-[0.3em] font-medium">
                  Precision Search
                </span>
                <div className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" />
              </div>
              <form 
                onSubmit={handleSearch}
                className="relative group"
              >
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search precision archive..."
                  className="w-64 md:w-80 bg-zinc-900/50 border border-zinc-800 rounded-full py-3 px-6 pl-12 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-white/20 focus:bg-zinc-900/80 transition-all backdrop-blur-md"
                />
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600 group-focus-within:text-white transition-colors">
                  {isSearching ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <Search size={18} />
                  )}
                </div>
              </form>
              {isSearching && (
                <motion.p 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-[10px] text-zinc-500 uppercase tracking-[0.2em] pr-4"
                >
                  Calling Maps Precision Engine...
                </motion.p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedMuseum && (
          <MuseumDetail 
            museum={selectedMuseum} 
            onClose={handleCloseDetail}
            onUpdate={updateMuseum}
          />
        )}
      </AnimatePresence>

      {/* Global Header & Navigation */}
      <AnimatePresence>
        {!isMenuOpen && !selectedMuseum && (
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="absolute top-8 left-8 z-[60] flex flex-col gap-6"
          >
            <div>
              <h1 className="text-zinc-100 font-serif text-3xl italic tracking-tight mb-1">Musea</h1>
              <p className="text-zinc-500 text-xs uppercase tracking-[0.3em] font-light">A personal cultural atlas</p>
            </div>
            
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setIsMenuOpen(true);
              }}
              className="w-12 h-12 flex items-center justify-center bg-zinc-900 border border-zinc-800 rounded-full text-zinc-400 hover:text-white hover:bg-zinc-800 transition-all shadow-xl"
            >
              <Menu size={20} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sidebar Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed left-0 top-0 h-full w-full md:w-80 bg-[#000000] border-r border-zinc-800 z-[150] p-12 flex flex-col justify-between shadow-2xl"
            style={{ backgroundColor: '#000000' }}
          >
            {/* Close button inside panel */}
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setIsMenuOpen(false);
              }}
              className="absolute top-8 right-8 w-10 h-10 flex items-center justify-center bg-zinc-900 border border-zinc-800 rounded-full text-zinc-400 hover:text-white hover:bg-zinc-800 transition-all z-[160]"
            >
              <X size={20} />
            </button>

            <div className="space-y-12">
              <div className="space-y-6">
                <div>
                  <h1 className="text-zinc-100 font-serif text-3xl italic tracking-tight mb-1">Musea</h1>
                  <p className="text-zinc-500 text-[10px] uppercase tracking-[0.3em] font-light">Archive System</p>
                </div>
                <div className="h-px bg-zinc-900 w-full" />
              </div>

              <div className="space-y-2">
                <h2 className="text-zinc-500 text-[10px] uppercase tracking-[0.4em]">Archive</h2>
                <nav className="space-y-6">
                  <button 
                    onClick={() => { setView('atlas'); setIsMenuOpen(false); }}
                    className={`flex items-center gap-4 group transition-colors ${view === 'atlas' ? 'text-white' : 'text-zinc-500 hover:text-white'}`}
                  >
                    <div className={`w-8 h-px transition-all ${view === 'atlas' ? 'w-12 bg-white' : 'bg-zinc-800 group-hover:w-12 group-hover:bg-white'}`} />
                    <span className="font-serif italic text-xl">The Atlas</span>
                  </button>
                  <button 
                    onClick={() => { setView('journal'); setIsMenuOpen(false); }}
                    className={`flex items-center gap-4 group transition-colors ${view === 'journal' ? 'text-white' : 'text-zinc-500 hover:text-white'}`}
                  >
                    <div className={`w-8 h-px transition-all ${view === 'journal' ? 'w-12 bg-white' : 'bg-zinc-800 group-hover:w-12 group-hover:bg-white'}`} />
                    <span className="font-serif italic text-xl">The Journal</span>
                  </button>
                  <button 
                    onClick={() => { setView('exhibitions'); setIsMenuOpen(false); }}
                    className={`flex items-center gap-4 group transition-colors ${view === 'exhibitions' ? 'text-white' : 'text-zinc-500 hover:text-white'}`}
                  >
                    <div className={`w-8 h-px transition-all ${view === 'exhibitions' ? 'w-12 bg-white' : 'bg-zinc-800 group-hover:w-12 group-hover:bg-white'}`} />
                    <span className="font-serif italic text-xl">Exhibitions</span>
                  </button>
                </nav>
              </div>

              <div className="space-y-4">
                <h2 className="text-zinc-500 text-[10px] uppercase tracking-[0.4em]">Categories</h2>
                <div className="flex flex-wrap gap-2">
                  {['Art', 'History', 'Science', 'Contemporary'].map(cat => (
                    <button
                      key={cat}
                      onClick={() => setActiveCategory(activeCategory === cat ? null : cat)}
                      className={`px-3 py-1 text-[10px] uppercase tracking-widest border transition-all ${
                        activeCategory === cat 
                          ? 'bg-white text-black border-white' 
                          : 'bg-transparent text-zinc-500 border-zinc-800 hover:border-zinc-500'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <h2 className="text-zinc-500 text-[10px] uppercase tracking-[0.4em]">Stats</h2>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-2xl font-serif italic text-zinc-300">{allMuseums.length}</p>
                    <p className="text-[10px] text-zinc-600 uppercase tracking-widest">Museums</p>
                  </div>
                  <div>
                    <p className="text-2xl font-serif italic text-zinc-300">
                      {new Set(allMuseums.map(m => m.city)).size}
                    </p>
                    <p className="text-[10px] text-zinc-600 uppercase tracking-widest">Cities</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <p className="text-zinc-600 text-[10px] leading-relaxed uppercase tracking-widest">
                A curated collection of spatial and temporal memories from the world's cultural institutions.
              </p>
              <div className="h-px bg-zinc-900 w-full" />
              <p className="text-zinc-700 text-[9px] uppercase tracking-widest">
                © 2024 Musea Archive
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Status Bar */}
      <div className="absolute bottom-8 right-8 z-20 flex items-center gap-6 text-[10px] text-zinc-500 uppercase tracking-[0.3em]">
        <div className="flex items-center gap-2">
          <Globe size={12} />
          <span>Orbital View</span>
        </div>
        <div className="w-px h-4 bg-zinc-800" />
        <div className="flex items-center gap-2">
          <BookOpen size={12} />
          <span>Archive Active</span>
        </div>
      </div>

      {/* Hint */}
      <AnimatePresence>
        {!selectedMuseum && !isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute bottom-24 left-1/2 -translate-x-1/2 z-20 pointer-events-none"
          >
            <p className="text-zinc-600 text-[10px] uppercase tracking-[0.5em] animate-pulse">
              Drag to rotate // Click to explore
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
