/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { VisualConfig, COLOR_PRESETS } from './types';
import ConstellationVisualizer from './components/ConstellationVisualizer';
import ExplainPanel from './components/ExplainPanel';
import { ChevronRight, ChevronLeft, Info, Moon, Play, Sparkles } from 'lucide-react';

const DEFAULT_CONFIG: VisualConfig = {
  particleCount: 85,
  maxDistance: 130,
  speedMultiplier: 0.9,
  particleRadius: 4.0,
  lineOpacity: 0.7,
  lineWidth: 1.2,
  themeId: 'classic',
  mouseMode: 'connect',
  mouseRadius: 160,
  boundaryMode: 'bounce',
  twinkle: true,
  showForceRing: true,
  clickShockwave: true
};

export default function App() {
  const [config, setConfig] = useState<VisualConfig>(DEFAULT_CONFIG);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [fps, setFps] = useState<number>(60);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);

  return (
    <div id="app-root-container" className="flex h-screen w-screen bg-slate-950 overflow-hidden font-sans text-slate-100">
      
      {/* 1. Left side constellation background and player */}
      <div className="relative flex-1 h-full min-w-0 flex flex-col">
        <ConstellationVisualizer
          config={config}
          isPlaying={isPlaying}
          setIsPlaying={setIsPlaying}
          onFpsUpdate={setFps}
        />

        {/* Floating Quick Action Overlay inside visualizer */}
        {/* Toggle sidebar button */}
        <button
          id="toggle-sidebar-button"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="absolute right-4 bottom-4 z-20 flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900/85 backdrop-blur-md border border-white/10 hover:bg-slate-800 text-xs font-medium text-slate-200 shadow-xl transition-all select-none hover:scale-105 active:scale-95 cursor-pointer"
          title={sidebarOpen ? "隐藏控制面板" : "显示配置面板"}
        >
          {sidebarOpen ? (
            <>
              <span>隐藏参数原理</span>
              <ChevronRight size={14} className="text-slate-400" />
            </>
          ) : (
            <>
              <ChevronLeft size={14} className="text-slate-400" />
              <span>展开参数与原理</span>
            </>
          )}
        </button>

        {/* Dynamic header watermark branding to keep layouts look polished but non-tech-larp */}
        <div className="absolute left-6 bottom-6 pointer-events-none select-none z-10 font-mono text-left opacity-30">
          <div className="text-[10px] tracking-[0.2em] font-bold text-white uppercase">HTML5 Canvas Engine</div>
          <div className="text-[8px] tracking-[0.05em] text-slate-400 mt-1">TIME-BASED DELTA-PHYSICS INTEGRATION</div>
        </div>
      </div>

      {/* 2. Interactive Sidebar Right Control Panel */}
      <div 
        id="side-bar-container"
        className={`h-full border-l border-white/5 shadow-2xl transition-all duration-300 ease-in-out flex flex-col shrink-0 ${
          sidebarOpen ? 'w-[420px] translate-x-0' : 'w-0 translate-x-[100%] border-l-0'
        }`}
      >
        <div className="w-[420px] h-full">
          <ExplainPanel
            config={config}
            setConfig={setConfig}
            fps={fps}
            isPlaying={isPlaying}
            setIsPlaying={setIsPlaying}
          />
        </div>
      </div>

    </div>
  );
}
