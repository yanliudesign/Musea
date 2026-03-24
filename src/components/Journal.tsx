import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Calendar, User } from 'lucide-react';

interface JournalEntry {
  id: string;
  title: string;
  excerpt: string;
  date: string;
  author: string;
  category: string;
  image: string;
}

const entries: JournalEntry[] = [
  {
    id: '1',
    title: 'The Silent Language of Stone',
    excerpt: 'Exploring the tactile history of ancient sculptures and the stories they whisper to the modern observer.',
    date: 'Oct 24, 2024',
    author: 'Elena Vance',
    category: 'Sculpture',
    image: 'https://picsum.photos/seed/journal-1/800/600',
  },
  {
    id: '2',
    title: 'Light as a Medium: The Digital Frontier',
    excerpt: 'How contemporary artists are using projection and light to redefine the boundaries of physical space.',
    date: 'Oct 12, 2024',
    author: 'Marcus Thorne',
    category: 'Digital Art',
    image: 'https://picsum.photos/seed/journal-2/800/600',
  },
  {
    id: '3',
    title: 'Curating the Future: AI in Museums',
    excerpt: 'A deep dive into how artificial intelligence is helping archivists preserve and categorize vast cultural collections.',
    date: 'Sep 28, 2024',
    author: 'Sarah Chen',
    category: 'Technology',
    image: 'https://picsum.photos/seed/journal-3/800/600',
  },
  {
    id: '4',
    title: 'The Architecture of Memory',
    excerpt: 'Why the buildings that house our history are just as important as the artifacts they contain.',
    date: 'Sep 15, 2024',
    author: 'Julian Ross',
    category: 'Architecture',
    image: 'https://picsum.photos/seed/journal-4/800/600',
  },
];

interface JournalProps {
  onBack: () => void;
}

export function Journal({ onBack }: JournalProps) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black overflow-y-auto selection:bg-white selection:text-black"
    >
      {/* Navigation Rail */}
      <div className="fixed left-8 top-1/2 -translate-y-1/2 z-20 hidden lg:flex flex-col items-center gap-12">
        <div className="w-px h-24 bg-white/10" />
        <span className="writing-mode-vertical-rl rotate-180 text-[10px] uppercase tracking-[0.5em] text-zinc-600 font-medium">
          Volume 01 // Archive
        </span>
        <div className="w-px h-24 bg-white/10" />
      </div>

      {/* Header */}
      <header className="relative h-[60vh] flex flex-col justify-center items-center px-8 border-b border-white/5">
        <button 
          onClick={onBack}
          className="absolute top-8 left-8 flex items-center gap-3 text-zinc-500 hover:text-white transition-colors group z-30"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          <span className="text-[10px] uppercase tracking-[0.4em] font-medium">Return</span>
        </button>

        <div className="text-center space-y-4">
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-[10px] uppercase tracking-[0.6em] text-zinc-500 font-medium"
          >
            The Musea Quarterly
          </motion.p>
          <motion.h1 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="font-serif italic text-[15vw] leading-none text-white tracking-tighter"
          >
            Journal
          </motion.h1>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4 text-[10px] uppercase tracking-[0.3em] text-zinc-600">
          <span>Scroll to Explore</span>
          <div className="w-12 h-px bg-white/10" />
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-8 lg:px-24 py-32">
        <div className="space-y-48">
          {entries.map((entry, index) => (
            <motion.article 
              key={entry.id}
              initial={{ opacity: 0, y: 60 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="group"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-24 items-start">
                {/* Meta Information */}
                <div className="lg:col-span-3 space-y-8 pt-2">
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase tracking-[0.3em] text-zinc-600 font-bold">Category</p>
                    <p className="text-sm text-zinc-400 font-light italic font-serif">{entry.category}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase tracking-[0.3em] text-zinc-600 font-bold">Date</p>
                    <p className="text-sm text-zinc-400 font-light">{entry.date}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase tracking-[0.3em] text-zinc-600 font-bold">Author</p>
                    <p className="text-sm text-zinc-400 font-light">{entry.author}</p>
                  </div>
                </div>

                {/* Main Content */}
                <div className="lg:col-span-9 space-y-12">
                  <div className="relative aspect-[16/9] overflow-hidden bg-zinc-900 group-hover:shadow-[0_0_50px_rgba(255,255,255,0.05)] transition-shadow duration-700">
                    <img 
                      src={entry.image} 
                      alt={entry.title}
                      className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105 opacity-80 group-hover:opacity-100"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 border border-white/5 pointer-events-none" />
                  </div>

                  <div className="max-w-2xl space-y-6">
                    <h2 className="text-4xl md:text-6xl font-serif font-light text-white leading-[1.1] tracking-tight">
                      {entry.title}
                    </h2>
                    <p className="text-zinc-500 leading-relaxed text-lg font-light">
                      {entry.excerpt}
                    </p>
                    <button className="flex items-center gap-4 text-white group/btn pt-4">
                      <span className="text-[10px] uppercase tracking-[0.4em] font-bold border-b border-white/20 pb-1 group-hover/btn:border-white transition-colors">
                        Read Full Entry
                      </span>
                      <ArrowRight size={16} className="group-hover/btn:translate-x-2 transition-transform" />
                    </button>
                  </div>
                </div>
              </div>
              
              {/* Divider */}
              <div className="mt-32 h-px w-full bg-white/5" />
            </motion.article>
          ))}
        </div>

        {/* Footer */}
        <footer className="mt-64 py-32 border-t border-white/5 flex flex-col items-center gap-16">
          <div className="font-serif italic text-6xl text-white/10 select-none">
            Musea Archive
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-12 text-center">
            <div className="space-y-4">
              <p className="text-[10px] uppercase tracking-[0.3em] text-zinc-600 font-bold">Explore</p>
              <ul className="text-xs text-zinc-400 space-y-2">
                <li className="hover:text-white cursor-pointer transition-colors">The Atlas</li>
                <li className="hover:text-white cursor-pointer transition-colors">Exhibitions</li>
                <li className="hover:text-white cursor-pointer transition-colors">Collections</li>
              </ul>
            </div>
            <div className="space-y-4">
              <p className="text-[10px] uppercase tracking-[0.3em] text-zinc-600 font-bold">Connect</p>
              <ul className="text-xs text-zinc-400 space-y-2">
                <li className="hover:text-white cursor-pointer transition-colors">Newsletter</li>
                <li className="hover:text-white cursor-pointer transition-colors">Submissions</li>
                <li className="hover:text-white cursor-pointer transition-colors">Contact</li>
              </ul>
            </div>
            <div className="space-y-4">
              <p className="text-[10px] uppercase tracking-[0.3em] text-zinc-600 font-bold">Legal</p>
              <ul className="text-xs text-zinc-400 space-y-2">
                <li className="hover:text-white cursor-pointer transition-colors">Privacy</li>
                <li className="hover:text-white cursor-pointer transition-colors">Terms</li>
                <li className="hover:text-white cursor-pointer transition-colors">Copyright</li>
              </ul>
            </div>
            <div className="space-y-4">
              <p className="text-[10px] uppercase tracking-[0.3em] text-zinc-600 font-bold">Social</p>
              <ul className="text-xs text-zinc-400 space-y-2">
                <li className="hover:text-white cursor-pointer transition-colors">Instagram</li>
                <li className="hover:text-white cursor-pointer transition-colors">Twitter</li>
                <li className="hover:text-white cursor-pointer transition-colors">Vimeo</li>
              </ul>
            </div>
          </div>

          <div className="pt-16 flex flex-col items-center gap-4">
            <div className="w-12 h-px bg-white/20" />
            <p className="text-[9px] uppercase tracking-[0.5em] text-zinc-600">
              © 2024 Musea Archive // Established in the Digital Void
            </p>
          </div>
        </footer>
      </main>
    </motion.div>
  );
}
