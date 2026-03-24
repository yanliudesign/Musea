import React from 'react';
import { motion } from 'motion/react';
import { Museum } from '../data/museums';
import { X, Calendar, MapPin, Quote, RefreshCw, Check, AlertCircle } from 'lucide-react';
import { searchMuseum } from '../services/geminiService';

interface MuseumDetailProps {
  museum: Museum;
  onClose: () => void;
  onUpdate?: (museum: Museum) => void;
}

export const MuseumDetail: React.FC<MuseumDetailProps> = ({ museum, onClose, onUpdate }) => {
  const [isSyncing, setIsSyncing] = React.useState(false);
  const [syncStatus, setSyncStatus] = React.useState<'idle' | 'success' | 'error'>('idle');

  const handleSync = async () => {
    if (isSyncing) return;
    setIsSyncing(true);
    setSyncStatus('idle');

    try {
      const result = await searchMuseum(`${museum.name} ${museum.city} ${museum.country}`);
      if (result && onUpdate) {
        const updatedMuseum: Museum = {
          ...museum,
          coordinates: result.coordinates,
          mapsUrl: result.mapsUrl,
          // Optionally update city/country if they were wrong
          city: result.city || museum.city,
          country: result.country || museum.country
        };
        onUpdate(updatedMuseum);
        setSyncStatus('success');
        setTimeout(() => setSyncStatus('idle'), 3000);
      } else {
        setSyncStatus('error');
      }
    } catch (error) {
      console.error("Sync failed:", error);
      setSyncStatus('error');
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="fixed right-0 top-0 h-full w-full md:w-[450px] bg-[#000000] border-l border-zinc-800 z-[140] overflow-y-auto shadow-2xl"
      style={{ backgroundColor: '#000000' }}
    >
      {/* Close Button */}
      <button 
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        className="absolute top-6 left-6 w-10 h-10 flex items-center justify-center bg-zinc-900 border border-zinc-800 rounded-full text-zinc-400 hover:text-white hover:bg-zinc-800 transition-all z-[150] shadow-lg"
      >
        <X size={20} />
      </button>

      {/* Image Header */}
      <div className="relative h-[300px] w-full overflow-hidden bg-zinc-900">
        <img 
          src={museum.image} 
          alt={museum.name}
          className="w-full h-full object-cover opacity-100"
          referrerPolicy="no-referrer"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.src = `https://picsum.photos/seed/${encodeURIComponent(museum.id)}/1200/800`;
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
        
        <div className="absolute bottom-8 left-8 right-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <span className="text-zinc-500 text-[10px] uppercase tracking-[0.4em] mb-2 block">
              {museum.category}
            </span>
            <h2 className="text-white font-serif text-3xl italic leading-tight">
              {museum.name}
            </h2>
          </motion.div>
        </div>
      </div>

      {/* Content */}
      <div className="p-8 space-y-12">
        {/* Meta Info */}
        <div className="grid grid-cols-2 gap-8">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-zinc-500 text-[10px] uppercase tracking-widest mb-1">
              <MapPin size={12} />
              Location
            </div>
            <p className="text-zinc-300 font-light">{museum.city}, {museum.country}</p>
            <div className="flex flex-col gap-2 mt-2">
              {museum.mapsUrl && (
                <a 
                  href={museum.mapsUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[10px] text-zinc-500 hover:text-white transition-colors uppercase tracking-widest"
                >
                  View on Google Maps
                </a>
              )}
              <button
                onClick={handleSync}
                disabled={isSyncing}
                className={`inline-flex items-center gap-2 text-[10px] uppercase tracking-widest transition-all ${
                  syncStatus === 'success' ? 'text-emerald-500' : 
                  syncStatus === 'error' ? 'text-rose-500' : 
                  'text-zinc-500 hover:text-white'
                }`}
              >
                {isSyncing ? (
                  <RefreshCw size={12} className="animate-spin" />
                ) : syncStatus === 'success' ? (
                  <Check size={12} />
                ) : syncStatus === 'error' ? (
                  <AlertCircle size={12} />
                ) : (
                  <RefreshCw size={12} />
                )}
                {isSyncing ? 'Syncing Precision...' : 
                 syncStatus === 'success' ? 'Coordinates Verified' : 
                 syncStatus === 'error' ? 'Sync Failed' : 
                 'Sync with Google Maps'}
              </button>
            </div>
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-zinc-500 text-[10px] uppercase tracking-widest mb-1">
              <Calendar size={12} />
              Visited
            </div>
            <p className="text-zinc-300 font-light">
              {new Date(museum.dateVisited).toLocaleDateString('en-US', {
                month: 'long',
                year: 'numeric'
              })}
            </p>
          </div>
        </div>

        {/* Divider */}
        <div className="h-px bg-zinc-800 w-full" />

        {/* Notes */}
        <div className="space-y-6">
          <div className="flex items-center gap-2 text-zinc-500 text-[10px] uppercase tracking-widest">
            <Quote size={12} />
            Reflections
          </div>
          <p className="text-zinc-400 font-serif italic text-lg leading-relaxed">
            "{museum.notes}"
          </p>
        </div>

        {/* Footer / Archive ID */}
        <div className="pt-12 opacity-20">
          <p className="text-[10px] text-zinc-500 uppercase tracking-[0.5em] text-center">
            Archive Entry // {museum.id.toUpperCase()}
          </p>
        </div>
      </div>
    </motion.div>
  );
};
