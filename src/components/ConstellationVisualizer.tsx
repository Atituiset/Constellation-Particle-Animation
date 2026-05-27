import React, { useEffect, useRef, useState } from 'react';
import { VisualConfig, COLOR_PRESETS, ColorPreset } from '../types';
import { Play, Pause, RotateCcw, Shield, Sparkles } from 'lucide-react';

interface Particle {
  x: number;
  y: number;
  r: number;
  xSpeed: number;
  ySpeed: number;
  xDirection: number;
  yDirection: number;
  lastDrawTime: number | null;
  opacity: number;
  baseRadius: number;
  twinklePhase: number;
  twinkleSpeed: number;
  // Dynamic forces for click shockwave
  forceX: number;
  forceY: number;
}

interface ConstellationVisualizerProps {
  config: VisualConfig;
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
  onFpsUpdate?: (fps: number) => void;
}

export default function ConstellationVisualizer({
  config,
  isPlaying,
  setIsPlaying,
  onFpsUpdate
}: ConstellationVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const configRef = useRef<VisualConfig>(config);
  const isPlayingRef = useRef<boolean>(isPlaying);
  const animationFrameId = useRef<number | null>(null);
  
  // Mouse coordinates state
  const mouseRef = useRef<{ x: number; y: number; active: boolean; rx: number; ry: number }>({
    x: 0,
    y: 0,
    active: false,
    rx: 0, // actual client coordinates vs target coordinates
    ry: 0
  });

  // Track click shockwave coordinates
  const clickWaveRef = useRef<{ x: number; y: number; radius: number; active: boolean; maxRadius: number } | null>(null);

  // Keep references up to date to avoid stale closures in frame loops
  useEffect(() => {
    configRef.current = config;
  }, [config]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
    // Notify or trigger loop if played
    if (isPlaying && !animationFrameId.current) {
      lastFrameTime.current = performance.now();
      requestAnimationFrame(renderLoop);
    }
  }, [isPlaying]);

  // Handle preset color lookups
  const activePreset = COLOR_PRESETS.find(p => p.id === config.themeId) || COLOR_PRESETS[0];

  // Helper function to initialize particles
  const initializeParticles = (width: number, height: number, count: number) => {
    const list: Particle[] = [];
    for (let i = 0; i < count; i++) {
      const radius = config.particleRadius * (0.6 + Math.random() * 0.8);
      list.push({
        x: Math.random() * (width - radius * 2) + radius,
        y: Math.random() * (height - radius * 2) + radius,
        r: radius,
        baseRadius: radius,
        xSpeed: (30 + Math.random() * 50), // base speed
        ySpeed: (30 + Math.random() * 50),
        xDirection: Math.random() > 0.5 ? 1 : -1,
        yDirection: Math.random() > 0.5 ? 1 : -1,
        lastDrawTime: null,
        opacity: 0.5 + Math.random() * 0.5,
        twinklePhase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.05 + Math.random() * 0.08,
        forceX: 0,
        forceY: 0
      });
    }
    particlesRef.current = list;
  };

  // Setup ResizeObserver and handle canvas size changes
  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return;
    
    const canvas = canvasRef.current;
    const container = containerRef.current;

    const handleResize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      
      // Update canvas logical and display sizes
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.scale(dpr, dpr);
      }

      // Re-initialize particles or wrap them within new bounds
      const currentCount = configRef.current.particleCount;
      if (particlesRef.current.length === 0) {
        initializeParticles(rect.width, rect.height, currentCount);
      } else {
        // Adjust bounds of existing particles so they don't screen lock outside
        particlesRef.current = particlesRef.current.map(p => ({
          ...p,
          x: Math.max(p.r, Math.min(rect.width - p.r, p.x)),
          y: Math.max(p.r, Math.min(rect.height - p.r, p.y))
        }));
        
        // Adjust particle list length if config changed
        adjustParticleCount(rect.width, rect.height, currentCount);
      }
    };

    const resizeObserver = new ResizeObserver(() => handleResize());
    resizeObserver.observe(container);

    // Initial resize call
    handleResize();

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  // Update particles array when count changes in settings
  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return;
    const dpr = window.devicePixelRatio || 1;
    const width = canvasRef.current.width / dpr;
    const height = canvasRef.current.height / dpr;
    adjustParticleCount(width, height, config.particleCount);
  }, [config.particleCount]);

  const adjustParticleCount = (width: number, height: number, targetCount: number) => {
    const current = particlesRef.current.length;
    if (current < targetCount) {
      // Add more
      const addition: Particle[] = [];
      for (let i = 0; i < targetCount - current; i++) {
        const radius = configRef.current.particleRadius * (0.6 + Math.random() * 0.8);
        addition.push({
          x: Math.random() * (width - radius * 2) + radius,
          y: Math.random() * (height - radius * 2) + radius,
          r: radius,
          baseRadius: radius,
          xSpeed: (30 + Math.random() * 50),
          ySpeed: (30 + Math.random() * 50),
          xDirection: Math.random() > 0.5 ? 1 : -1,
          yDirection: Math.random() > 0.5 ? 1 : -1,
          lastDrawTime: null,
          opacity: 0.5 + Math.random() * 0.5,
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleSpeed: 0.05 + Math.random() * 0.08,
          forceX: 0,
          forceY: 0
        });
      }
      particlesRef.current = [...particlesRef.current, ...addition];
    } else if (current > targetCount) {
      // Slice excess
      particlesRef.current = particlesRef.current.slice(0, targetCount);
    }
  };

  // Re-randomize particles helper
  const handleReset = () => {
    if (!canvasRef.current) return;
    const dpr = window.devicePixelRatio || 1;
    const width = canvasRef.current.width / dpr;
    const height = canvasRef.current.height / dpr;
    initializeParticles(width, height, config.particleCount);
  };

  // Trigger click shockwave pushing particles outwards
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || !config.clickShockwave) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    clickWaveRef.current = {
      x: clickX,
      y: clickY,
      radius: 0,
      active: true,
      maxRadius: 160
    };

    // Apply immediate high outward forces to nearby particles
    particlesRef.current.forEach(p => {
      const dx = p.x - clickX;
      const dy = p.y - clickY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 200 && dist > 1) {
        // Force calculation (highest near center)
        const power = (200 - dist) * 4;
        p.forceX += (dx / dist) * power;
        p.forceY += (dy / dist) * power;
      }
    });
  };

  // Real-time delta update loop
  const lastFrameTime = useRef<number>(performance.now());
  const fpsFrameCount = useRef<number>(0);
  const fpsLastTime = useRef<number>(performance.now());

  const renderLoop = (time: DOMHighResTimeStamp) => {
    if (!isPlayingRef.current) {
      animationFrameId.current = null;
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      animationFrameId.current = requestAnimationFrame(renderLoop);
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      animationFrameId.current = requestAnimationFrame(renderLoop);
      return;
    }

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.width / dpr;
    const height = canvas.height / dpr;

    // Direct performance measurement for client FPS reporting
    fpsFrameCount.current++;
    const now = performance.now();
    if (now - fpsLastTime.current >= 1000) {
      if (onFpsUpdate) {
        onFpsUpdate(Math.round((fpsFrameCount.current * 1000) / (now - fpsLastTime.current)));
      }
      fpsFrameCount.current = 0;
      fpsLastTime.current = now;
    }

    const dTime = Math.min((now - lastFrameTime.current) / 1000, 0.1); // Cap delta time at 0.1s to avoid jumps
    lastFrameTime.current = now;

    const currentConfig = configRef.current;
    const currentPreset = COLOR_PRESETS.find(p => p.id === currentConfig.themeId) || COLOR_PRESETS[0];

    // 1. Clear Canvas with the appropriate theme bg
    ctx.clearRect(0, 0, width, height);
    
    // Draw canvas custom background gradients if minimal-light or complex themes
    if (currentPreset.customBgStyle) {
      if (currentPreset.customBgStyle.startsWith('radial-gradient')) {
        const gradient = ctx.createRadialGradient(
          width / 2, height / 2, 20,
          width / 2, height / 2, Math.max(width, height) * 0.8
        );
        // Quick parse for color steps
        if (currentPreset.id === 'nebula') {
          gradient.addColorStop(0, '#150630');
          gradient.addColorStop(0.5, '#070216');
          gradient.addColorStop(1, '#020008');
        } else if (currentPreset.id === 'solar') {
          gradient.addColorStop(0, '#260f00');
          gradient.addColorStop(0.6, '#0f0500');
          gradient.addColorStop(1, '#050200');
        } else if (currentPreset.id === 'aurora') {
          gradient.addColorStop(0, '#02241b');
          gradient.addColorStop(0.7, '#01100b');
          gradient.addColorStop(1, '#000705');
        } else {
          gradient.addColorStop(0, '#121214');
          gradient.addColorStop(1, '#050505');
        }
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);
      } else {
        ctx.fillStyle = currentPreset.customBgStyle;
        ctx.fillRect(0, 0, width, height);
      }
    }

    // 2. Render shockwave visual circle overlay
    if (clickWaveRef.current && clickWaveRef.current.active) {
      const wave = clickWaveRef.current;
      wave.radius += dTime * 350; // Expand shockwave at 350px/sec
      if (wave.radius > wave.maxRadius) {
        wave.active = false;
      } else {
        ctx.beginPath();
        ctx.arc(wave.x, wave.y, wave.radius, 0, Math.PI * 2);
        const waveAlpha = (1 - wave.radius / wave.maxRadius) * 0.3;
        ctx.strokeStyle = `rgba(${currentPreset.lineColor}, ${waveAlpha})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }

    const mouse = mouseRef.current;
    // Standard mouse smoothing easing
    mouse.rx += (mouse.x - mouse.rx) * 0.2;
    mouse.ry += (mouse.y - mouse.ry) * 0.2;

    // Draw mouse interaction ring bounds helper
    if (mouse.active && currentConfig.showForceRing && currentConfig.mouseMode !== 'none') {
      ctx.beginPath();
      ctx.arc(mouse.rx, mouse.ry, currentConfig.mouseRadius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${currentPreset.lineColor}, 0.08)`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // 3. Update physics coordinates of each point
    const pts = particlesRef.current;
    pts.forEach(p => {
      // Delta time speed scaled by settings
      const speedModifier = currentConfig.speedMultiplier;
      const stepX = p.xSpeed * dTime * p.xDirection * speedModifier;
      const stepY = p.ySpeed * dTime * p.yDirection * speedModifier;

      p.x += stepX;
      p.y += stepY;

      // Handle custom user-interactivity forces (Attract / Repel / Pull)
      if (mouse.active && currentConfig.mouseMode !== 'none') {
        const dx = p.x - mouse.rx;
        const dy = p.y - mouse.ry;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < currentConfig.mouseRadius && dist > 2) {
          const power = (currentConfig.mouseRadius - dist) / currentConfig.mouseRadius;
          const forceAmount = power * dTime * 140; // Force scaler
          if (currentConfig.mouseMode === 'attract') {
            // Pull closer to mouse
            p.x -= (dx / dist) * forceAmount;
            p.y -= (dy / dist) * forceAmount;
          } else if (currentConfig.mouseMode === 'repel') {
            // Push away
            p.x += (dx / dist) * forceAmount;
            p.y += (dy / dist) * forceAmount;
          }
        }
      }

      // Absorb and damp dynamic explosive force velocities
      if (Math.abs(p.forceX) > 0.01 || Math.abs(p.forceY) > 0.01) {
        p.x += p.forceX * dTime;
        p.y += p.forceY * dTime;
        p.forceX *= Math.pow(0.02, dTime); // rapid decay
        p.forceY *= Math.pow(0.02, dTime);
      }

      // Multi-boundary processing modes
      if (currentConfig.boundaryMode === 'bounce') {
        if (p.x - p.r <= 0) {
          p.x = p.r;
          p.xDirection = 1;
        } else if (p.x + p.r >= width) {
          p.x = width - p.r;
          p.xDirection = -1;
        }

        if (p.y - p.r <= 0) {
          p.y = p.r;
          p.yDirection = 1;
        } else if (p.y + p.r >= height) {
          p.y = height - p.r;
          p.yDirection = -1;
        }
      } else {
        // Wrap mode
        if (p.x < -p.r) p.x = width + p.r;
        else if (p.x > width + p.r) p.x = -p.r;

        if (p.y < -p.r) p.y = height + p.r;
        else if (p.y > height + p.r) p.y = -p.r;
      }

      // Handle Twinkling Phase logic
      if (currentConfig.twinkle) {
        p.twinklePhase += p.twinkleSpeed;
        const sizeShift = Math.sin(p.twinklePhase) * 0.35;
        p.r = Math.max(0.5, p.baseRadius * (1 + sizeShift));
      } else {
        p.r = p.baseRadius;
      }
    });

    const activeOpacityScalar = currentConfig.lineOpacity;
    const maxDis = currentConfig.maxDistance;

    // 4. Pairwise connection drawing
    for (let i = 0; i < pts.length; i++) {
      const p1 = pts[i];

      // Draw standard particle arc circle
      ctx.beginPath();
      ctx.arc(p1.x, p1.y, p1.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${currentPreset.particleColor}, ${p1.opacity})`;
      ctx.fill();

      for (let j = i + 1; j < pts.length; j++) {
        const p2 = pts[j];
        const dx = p1.x - p2.x;
        const dy = p1.y - p2.y;
        const d = Math.sqrt(dx * dx + dy * dy);

        // Distance constraint check
        if (d > maxDis) {
          continue;
        }

        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.closePath();

        // Calculate visual opacity based on real distance to limit ratio
        const normalizedRatio = 1 - d / maxDis;
        const finalAlpha = normalizedRatio * activeOpacityScalar;
        
        ctx.strokeStyle = `rgba(${currentPreset.lineColor}, ${finalAlpha})`;
        ctx.lineWidth = currentConfig.lineWidth;
        ctx.stroke();
      }

      // 5. Connect mouse node as an interactive pseudo particle if mode is "connect"
      if (mouse.active && currentConfig.mouseMode === 'connect') {
        const dx = p1.x - mouse.rx;
        const dy = p1.y - mouse.ry;
        const d = Math.sqrt(dx * dx + dy * dy);

        if (d < currentConfig.mouseRadius) {
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(mouse.rx, mouse.ry);
          ctx.closePath();

          const normalizedRatio = 1 - d / currentConfig.mouseRadius;
          // Connect links shine brighter
          const finalAlpha = normalizedRatio * activeOpacityScalar * 1.5;
          ctx.strokeStyle = `rgba(${currentPreset.lineColor}, ${finalAlpha})`;
          ctx.lineWidth = currentConfig.lineWidth * 1.4;
          ctx.stroke();
        }
      }
    }

    // Retarget next frame callback recursively
    animationFrameId.current = requestAnimationFrame(renderLoop);
  };

  // Bind mouse move and leave tracking listeners to canvas
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    mouseRef.current = {
      ...mouseRef.current,
      x,
      y,
      active: true
    };
  };

  const handleMouseEnter = () => {
    mouseRef.current.active = true;
  };

  const handleMouseLeave = () => {
    mouseRef.current.active = false;
  };

  return (
    <div className="relative w-full h-full flex flex-col bg-slate-950 overflow-hidden select-none">
      {/* Absolute canvas wrapper scaling cleanly to full container dimensions */}
      <div 
        ref={containerRef} 
        className={`relative flex-1 w-full h-full ${activePreset.canvasBg} transition-colors duration-500`}
      >
        <canvas
          id="constellation-canvas"
          ref={canvasRef}
          onMouseMove={handleMouseMove}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onClick={handleCanvasClick}
          className="absolute inset-0 block cursor-crosshair z-0"
        />

        {/* Visual indicators Overlay inside canvas showing active forces */}
        <div className="absolute top-4 left-4 flex flex-col gap-1 z-10 pointer-events-none drop-shadow-md">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75`} style={{ backgroundColor: activePreset.accentColor }} />
              <span className="relative inline-flex rounded-full h-2 w-2" style={{ backgroundColor: activePreset.accentColor }} />
            </span>
            <span className="text-white font-mono text-xs uppercase tracking-wider font-semibold">
              {activePreset.name} (LIVE)
            </span>
          </div>
          <div className="text-slate-400 font-mono text-[10px] uppercase">
            粒子活跃数: {particlesRef.current.length} 点 | 感应半径: {config.maxDistance}px
          </div>
        </div>

        {/* Mini Trigger controls overlay inside canvas */}
        <div className="absolute top-4 right-4 flex items-center bg-slate-900/40 backdrop-blur-md border border-white/5 rounded-lg px-2 py-1 z-10 gap-1 shadow-lg">
          <button
            id="control-play-pause"
            onClick={() => setIsPlaying(!isPlaying)}
            className="p-1.5 hover:bg-white/10 rounded-md transition-colors text-white"
            title={isPlaying ? "暂停动画" : "播放动画"}
          >
            {isPlaying ? <Pause size={14} className="fill-white" /> : <Play size={14} className="fill-white" />}
          </button>
          
          <button
            id="control-reseed"
            onClick={handleReset}
            className="p-1.5 hover:bg-white/10 rounded-md transition-colors text-white"
            title="重新生成随机位置"
          >
            <RotateCcw size={14} />
          </button>
        </div>

        {config.clickShockwave && (
          <div className="absolute bottom-4 left-4 text-white/40 font-mono text-[9px] pointer-events-none z-10 backdrop-blur-sm bg-black/10 px-2 py-1 rounded">
            💡 提示：点击画布触发粒子排斥冲击波
          </div>
        )}
      </div>
    </div>
  );
}
