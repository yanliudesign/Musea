import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import * as topojson from 'topojson-client';
import { motion, AnimatePresence } from 'motion/react';
import { Museum } from '../data/museums';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';

interface AtlasProps {
  onSelectMuseum: (museum: Museum) => void;
  selectedMuseumId?: string;
  museums: Museum[];
  focusCoordinates?: [number, number]; // [longitude, latitude]
}

export const Atlas: React.FC<AtlasProps> = ({ onSelectMuseum, selectedMuseumId, museums, focusCoordinates }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [dimensions, setDimensions] = useState({ 
    width: typeof window !== 'undefined' ? window.innerWidth : 0, 
    height: typeof window !== 'undefined' ? window.innerHeight : 0 
  });
  const [worldData, setWorldData] = useState<any>(null);
  const [rotation, setRotation] = useState<[number, number, number]>([0, -30, 0]);
  const [scale, setScale] = useState(300);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [nearbyMuseums, setNearbyMuseums] = useState<Museum[] | null>(null);
  const [popupPos, setPopupPos] = useState<{ x: number, y: number } | null>(null);

  // Fetch world data
  useEffect(() => {
    d3.json('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json')
      .then((data: any) => {
        setWorldData(data);
      })
      .catch(err => {
        console.error('Failed to load world atlas:', err);
      });
  }, []);

  // Handle focus coordinates
  useEffect(() => {
    if (focusCoordinates) {
      const [lon, lat] = focusCoordinates;
      
      // Animate rotation and scale
      const startRotation = rotation;
      const endRotation: [number, number, number] = [-lon, -lat, 0];
      const startScale = scale;
      const endScale = 4500; // Zoom in to city level

      d3.transition()
        .duration(1500)
        .ease(d3.easeCubicInOut)
        .tween('focus', () => {
          const r = d3.interpolate(startRotation, endRotation);
          const s = d3.interpolate(startScale, endScale);
          return (t) => {
            setRotation(r(t) as [number, number, number]);
            setScale(s(t));
          };
        });
    }
  }, [focusCoordinates]);

  // Handle resize with ResizeObserver
  useEffect(() => {
    if (!containerRef.current) return;

    const update = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight,
        });
      }
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Process museums to handle overlapping points
  const processedMuseums = useMemo(() => {
    const grouped = new Map<string, Museum[]>();
    
    // Group by a coarser grid (approx 5km) to catch museums in the same city area
    museums.forEach(m => {
      const key = `${m.coordinates[0].toFixed(2)},${m.coordinates[1].toFixed(2)}`;
      if (!grouped.has(key)) grouped.set(key, []);
      grouped.get(key)!.push(m);
    });

    return museums.map(m => {
      const key = `${m.coordinates[0].toFixed(2)},${m.coordinates[1].toFixed(2)}`;
      const group = grouped.get(key)!;
      if (group.length <= 1) return { ...m, jitter: [0, 0] };

      const index = group.indexOf(m);
      const total = group.length;
      
      // Visual separation that scales with zoom
      const radius = (0.05 + (total * 0.01)) * (1000 / Math.max(scale, 500)); 
      const angle = (index / total) * 2 * Math.PI;
      
      return {
        ...m,
        jitter: [Math.cos(angle) * radius, Math.sin(angle) * radius]
      };
    });
  }, [museums, scale]);

  // D3 Projection
  const projection = useMemo(() => {
    return d3.geoOrthographic()
      .scale(scale)
      .translate([dimensions.width / 2, dimensions.height / 2])
      .rotate(rotation)
      .clipAngle(90);
  }, [dimensions, rotation, scale]);

  // Canvas Rendering for Globe Background
  useEffect(() => {
    if (!canvasRef.current || !worldData) return;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    if (!context) return;

    // Clear and set up
    context.clearRect(0, 0, dimensions.width, dimensions.height);
    const path = d3.geoPath(projection, context);

    // 1. Draw Globe Sphere (The Sea)
    context.beginPath();
    context.arc(dimensions.width / 2, dimensions.height / 2, scale, 0, 2 * Math.PI);
    const gradient = context.createRadialGradient(
      dimensions.width / 2 - scale * 0.3, 
      dimensions.height / 2 - scale * 0.3, 
      0,
      dimensions.width / 2, 
      dimensions.height / 2, 
      scale
    );
    gradient.addColorStop(0, '#2a2a2d');
    gradient.addColorStop(1, '#121214');
    context.fillStyle = gradient;
    context.fill();
    context.strokeStyle = '#27272a';
    context.lineWidth = 1;
    context.stroke();

    // 2. Draw Graticule
    context.beginPath();
    path(d3.geoGraticule()());
    context.strokeStyle = 'rgba(63,63,70,0.15)';
    context.lineWidth = 0.5;
    context.setLineDash([2, 2]);
    context.stroke();
    context.setLineDash([]);

    // 3. Draw Countries
    context.beginPath();
    path(topojson.feature(worldData, worldData.objects.countries) as any);
    context.fillStyle = '#1a1a1a';
    context.fill();
    context.strokeStyle = '#333333';
    context.lineWidth = 0.5;
    context.stroke();

    // 4. Draw Journey Lines
    context.beginPath();
    path({
      type: 'LineString',
      coordinates: museums
        .sort((a, b) => new Date(a.dateVisited).getTime() - new Date(b.dateVisited).getTime())
        .map(m => m.coordinates)
    } as any);
    context.strokeStyle = 'rgba(63,63,70,0.3)';
    context.lineWidth = 0.5;
    context.setLineDash([4, 4]);
    context.stroke();
    context.setLineDash([]);

    // 5. Draw Museum Markers on Canvas (Perfect Sync)
    processedMuseums.forEach((museum: any) => {
      const [lon, lat] = museum.coordinates;
      const jitteredLon = lon + (museum.jitter?.[0] || 0);
      const jitteredLat = lat + (museum.jitter?.[1] || 0);
      
      const coords = projection([jitteredLon, jitteredLat]);
      const isVisible = coords && d3.geoDistance([lon, lat], [-rotation[0], -rotation[1]]) < 1.57;

      if (!isVisible) return;

      const isSelected = selectedMuseumId === museum.id;

      // Draw Glow
      context.beginPath();
      context.arc(coords[0], coords[1], isSelected ? 8 : 3, 0, 2 * Math.PI);
      context.fillStyle = isSelected ? 'rgba(255, 255, 255, 0.4)' : 'rgba(161, 161, 170, 0.2)';
      context.fill();

      // Draw Core
      context.beginPath();
      context.arc(coords[0], coords[1], isSelected ? 5 : 2, 0, 2 * Math.PI);
      context.fillStyle = '#ffffff';
      context.fill();

      if (isSelected) {
        context.strokeStyle = '#ffffff';
        context.lineWidth = 2;
        context.stroke();
      }

      // Draw Label (Simplified for performance during drag)
      if (isSelected || scale > 1500) {
        context.font = '8px Inter, sans-serif';
        context.fillStyle = isSelected ? '#ffffff' : 'rgba(161, 161, 170, 0.6)';
        context.textAlign = 'left';
        context.fillText(museum.name.toUpperCase(), coords[0] + 10, coords[1] + 3);
      }
    });

  }, [worldData, projection, dimensions, scale, museums, rotation, selectedMuseumId, processedMuseums]);

  // Interaction handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (isAnimating) return;
    setIsDragging(true);
    const startX = e.clientX;
    const startY = e.clientY;
    const startRotation = [...rotation] as [number, number, number];

    let rafId: number;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const dx = (moveEvent.clientX - startX) * 0.25;
        const dy = (moveEvent.clientY - startY) * 0.25;
        setRotation([startRotation[0] + dx, startRotation[1] - dy, startRotation[2]]);
      });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    if (nearbyMuseums) {
      setNearbyMuseums(null);
      setPopupPos(null);
    }

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  const handleZoom = (delta: number) => {
    if (isAnimating) return;
    setScale(prev => Math.max(150, Math.min(5000, prev + delta)));
  };

  const resetView = () => {
    if (isAnimating) return;
    animateTo([0, -30, 0], 300);
  };

  const animateTo = (targetRotation: [number, number, number], targetScale: number) => {
    setIsAnimating(true);
    const iRotation = d3.interpolate(rotation, targetRotation);
    const iScale = d3.interpolate(scale, targetScale);

    const duration = 1000;
    const start = performance.now();

    const animate = (time: number) => {
      const elapsed = time - start;
      const t = Math.min(1, elapsed / duration);
      const easedT = d3.easeCubicOut(t);

      setRotation(iRotation(easedT) as [number, number, number]);
      setScale(iScale(easedT));

      if (t < 1) {
        requestAnimationFrame(animate);
      } else {
        setIsAnimating(false);
      }
    };

    requestAnimationFrame(animate);
  };

  const handleCountryClick = (feature: any) => {
    if (isAnimating) return;
    const centroid = d3.geoCentroid(feature);
    // Adjust rotation to center the country
    // Centroid is [lon, lat], target rotation is [-lon, -lat, 0]
    animateTo([-centroid[0], -centroid[1], 0], 1200);
  };

  // Render
  if (dimensions.width === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#050505]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-2 border-zinc-800 border-t-zinc-400 rounded-full animate-spin" />
          <p className="text-zinc-500 font-serif italic tracking-widest text-sm">
            Calibrating Atlas...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div 
      ref={containerRef} 
      className="relative w-full h-full bg-[#050505] overflow-hidden cursor-grab active:cursor-grabbing"
      onMouseDown={handleMouseDown}
    >
      {/* Immersive Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(24,24,27,0.5)_0%,transparent_70%)]" />
        <div className="absolute inset-0 opacity-30 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]" />
      </div>
      
      {/* High-Performance Canvas Globe Background */}
      <canvas
        ref={canvasRef}
        width={dimensions.width}
        height={dimensions.height}
        className="absolute inset-0 z-0 pointer-events-none"
      />
      
      <svg 
        width={dimensions.width} 
        height={dimensions.height} 
        className="relative z-10 block mx-auto pointer-events-none"
      >
        <defs>
          <filter id="glow">
            <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        {/* Debug Info */}
        <text x={20} y={dimensions.height - 20} className="fill-zinc-800 text-[8px] uppercase tracking-widest pointer-events-none">
          Viewport: {Math.round(dimensions.width)}x{Math.round(dimensions.height)} // Scale: {scale}
        </text>

        {/* Museum Interaction Layer (Invisible Hit Areas) */}
        {processedMuseums.map((museum: any) => {
          const [lon, lat] = museum.coordinates;
          const jitteredLon = lon + (museum.jitter?.[0] || 0);
          const jitteredLat = lat + (museum.jitter?.[1] || 0);
          
          const coords = projection([jitteredLon, jitteredLat]);
          const isVisible = coords && d3.geoDistance([lon, lat], [-rotation[0], -rotation[1]]) < 1.57;

          if (!isVisible) return null;

          const isSelected = selectedMuseumId === museum.id;

          return (
            <g 
              key={museum.id} 
              className="cursor-pointer group pointer-events-auto"
              onMouseDown={(e) => {
                e.stopPropagation();
                
                // Check for other museums very close to this one in screen space
                const threshold = 15; // pixels
                const closeOnes = processedMuseums.filter(m => {
                  const mCoords = projection(m.coordinates);
                  if (!mCoords) return false;
                  const dist = Math.sqrt(Math.pow(mCoords[0] - coords[0], 2) + Math.pow(mCoords[1] - coords[1], 2));
                  return dist < threshold;
                });

                if (closeOnes.length > 1 && scale < 2000) {
                  setNearbyMuseums(closeOnes);
                  setPopupPos({ x: coords[0], y: coords[1] });
                  return;
                }

                onSelectMuseum(museum);
                
                if (scale < 3000) {
                  animateTo([-museum.coordinates[0], -museum.coordinates[1], 0], 4500);
                } else {
                  animateTo([-museum.coordinates[0], -museum.coordinates[1], 0], scale);
                }
              }}
            >
              {/* Invisible hit area */}
              <circle
                cx={coords[0]}
                cy={coords[1]}
                r={isSelected ? 25 : 15}
                fill="transparent"
              />

              {/* Marker Dot */}
              <circle
                cx={coords[0]}
                cy={coords[1]}
                r={isSelected ? 6 : 3}
                fill={isSelected ? "#ffffff" : "#a1a1aa"}
                opacity={isSelected ? 1 : 0.6}
                className="transition-all duration-300"
              />

              {/* Labels */}
              <g 
                style={{ 
                  opacity: isSelected ? 1 : (isDragging ? 0.1 : 0.4),
                  transition: 'opacity 0.3s ease'
                }}
              >
                {/* Museum Name */}
                <text
                  x={coords[0] + (isSelected ? 12 : 8)}
                  y={coords[1] + (isSelected ? 0 : 3)}
                  className={`fill-white font-sans uppercase tracking-wider transition-all duration-300 ${isSelected ? 'text-[10px] font-bold' : 'text-[7px]'}`}
                  style={{
                    textShadow: '0 0 4px rgba(0,0,0,0.9)'
                  }}
                >
                  {museum.name}
                </text>
                
                {/* Location Info - Only show when selected */}
                {isSelected && (
                  <text
                    x={coords[0] + 12}
                    y={coords[1] + 12}
                    className="fill-zinc-400 text-[8px] font-sans uppercase tracking-[0.2em]"
                    style={{
                      textShadow: '0 0 4px rgba(0,0,0,0.9)'
                    }}
                  >
                    {museum.city}, {museum.country}
                  </text>
                )}
              </g>
            </g>
          );
        })}
      </svg>

      {/* Proximity Selection Popup */}
      <AnimatePresence>
        {nearbyMuseums && popupPos && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 10 }}
            className="absolute z-50 bg-zinc-900/95 border border-zinc-800 rounded-xl p-2 shadow-2xl backdrop-blur-md min-w-[200px]"
            style={{ 
              left: popupPos.x + 20, 
              top: popupPos.y - 40,
            }}
          >
            <div className="text-[10px] text-zinc-500 uppercase tracking-widest mb-2 px-2 border-b border-zinc-800 pb-1">
              Multiple Locations Found
            </div>
            <div className="flex flex-col gap-1 max-h-[300px] overflow-y-auto custom-scrollbar">
              {nearbyMuseums.map((m) => (
                <button
                  key={m.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectMuseum(m);
                    setNearbyMuseums(null);
                    setPopupPos(null);
                    animateTo([-m.coordinates[0], -m.coordinates[1], 0], 4500);
                  }}
                  className="flex flex-col items-start p-2 hover:bg-zinc-800 rounded-lg transition-colors text-left group"
                >
                  <span className="text-xs text-zinc-200 group-hover:text-white font-medium">{m.name}</span>
                  <span className="text-[10px] text-zinc-500">{m.city}, {m.country}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Controls */}
      <div className="absolute top-48 left-8 z-20 flex flex-col gap-4">
        <button 
          onClick={() => handleZoom(50)}
          className="w-10 h-10 flex items-center justify-center bg-zinc-900/50 border border-zinc-800 rounded-full text-zinc-400 hover:text-white hover:bg-zinc-800 transition-all"
        >
          <ZoomIn size={18} />
        </button>
        <button 
          onClick={() => handleZoom(-50)}
          className="w-10 h-10 flex items-center justify-center bg-zinc-900/50 border border-zinc-800 rounded-full text-zinc-400 hover:text-white hover:bg-zinc-800 transition-all"
        >
          <ZoomOut size={18} />
        </button>
        <button 
          onClick={resetView}
          className="w-10 h-10 flex items-center justify-center bg-zinc-900/50 border border-zinc-800 rounded-full text-zinc-400 hover:text-white hover:bg-zinc-800 transition-all"
        >
          <RotateCcw size={18} />
        </button>
      </div>
    </div>
  );
};
