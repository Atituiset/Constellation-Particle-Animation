import React, { useState } from 'react';
import { Sparkles, Code, BookOpen, Settings, Zap, Compass, RefreshCw } from 'lucide-react';
import { VisualConfig, COLOR_PRESETS } from '../types';

interface ExplainPanelProps {
  config: VisualConfig;
  setConfig: React.Dispatch<React.SetStateAction<VisualConfig>>;
  fps: number;
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
}

export default function ExplainPanel({
  config,
  setConfig,
  fps,
  isPlaying,
  setIsPlaying
}: ExplainPanelProps) {
  const [activeTab, setActiveTab] = useState<'settings' | 'explain' | 'code'>('settings');

  // Helper adjustment triggers
  const updateConfig = <K extends keyof VisualConfig>(key: K, value: VisualConfig[K]) => {
    setConfig(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const activePreset = COLOR_PRESETS.find(p => p.id === config.themeId) || COLOR_PRESETS[0];

  return (
    <div id="explain-panel-container" className="flex flex-col h-full bg-[#0a0c10] border-l border-white/5 text-slate-200 overflow-hidden font-sans">
      {/* Header section with branding & real-time metric indicators */}
      <div className="p-4 border-b border-white/5 bg-[#0e1117] flex justify-between items-center shrink-0">
        <div>
          <h2 className="text-sm font-semibold text-white tracking-wide uppercase flex items-center gap-2">
            <Sparkles size={14} className="text-amber-400 animate-pulse" />
            星空连线粒子动画
          </h2>
          <p className="text-[10px] text-slate-400 mt-0.5 font-mono">Constellation Canvas playground</p>
        </div>
        
        {/* Real-time FPS indicator */}
        <div className="flex items-center gap-1.5 bg-green-500/10 border border-green-500/20 px-2 py-0.5 rounded-full">
          <span className="h-1.5 w-1.5 rounded-full bg-green-400 animate-pulse" />
          <span className="text-[10px] text-green-400 font-mono font-bold leading-none">
            {fps} FPS
          </span>
        </div>
      </div>

      {/* Modern navigation toggles */}
      <div className="flex border-b border-white/5 bg-[#0e1117]/60 p-1 gap-1 shrink-0">
        <button
          id="tab-settings"
          onClick={() => setActiveTab('settings')}
          className={`flex-1 py-1.5 px-3 rounded text-[11px] font-medium transition-all flex items-center justify-center gap-1.5 ${
            activeTab === 'settings' 
              ? 'bg-slate-800 text-white shadow-sm' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Settings size={12} />
          参数调节 (Tuning)
        </button>
        <button
          id="tab-explain"
          onClick={() => setActiveTab('explain')}
          className={`flex-1 py-1.5 px-3 rounded text-[11px] font-medium transition-all flex items-center justify-center gap-1.5 ${
            activeTab === 'explain' 
              ? 'bg-slate-800 text-white shadow-sm' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <BookOpen size={12} />
          原理拆解 (Theory)
        </button>
        <button
          id="tab-code"
          onClick={() => setActiveTab('code')}
          className={`flex-1 py-1.5 px-3 rounded text-[11px] font-medium transition-all flex items-center justify-center gap-1.5 ${
            activeTab === 'code' 
              ? 'bg-slate-800 text-white shadow-sm' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Code size={12} />
          视频核心源码
        </button>
      </div>

      {/* Scrollable control workspace */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5 custom-scrollbar pb-10">
        {activeTab === 'settings' && (
          <div className="space-y-4 animate-fadeIn">
            
            {/* 1. Preset Styles picker */}
            <div className="space-y-2">
              <label className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block">
                🌌 星空视觉主题款式 (Color Presets)
              </label>
              <div className="grid grid-cols-2 gap-2">
                {COLOR_PRESETS.map(preset => {
                  const isSelected = config.themeId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      id={`preset-btn-${preset.id}`}
                      onClick={() => updateConfig('themeId', preset.id)}
                      className={`text-left p-2.5 rounded-lg border text-xs relative overflow-hidden transition-all duration-300 ${
                        isSelected 
                          ? 'bg-slate-900 border-white/20 shadow-md ring-1 ring-white/10' 
                          : 'bg-slate-950/40 border-white/5 hover:border-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        <span 
                          className="h-2.5 w-2.5 rounded-full border border-white/10" 
                          style={{ backgroundColor: `rgb(${preset.particleColor})` }}
                        />
                        <span className="font-semibold text-[11px] text-white">
                          {preset.name.split(' ')[0]}
                        </span>
                      </div>
                      <p className="text-[9px] text-slate-500 mt-1 leading-normal truncate-2-lines">
                        {preset.description}
                      </p>
                      {isSelected && (
                        <div className="absolute right-1 top-1 w-2 h-2 rounded-full bg-white animate-pulse" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Divider */}
            <hr className="border-white/5 my-2" />

            {/* 2. Physics / Particle tuning */}
            <div className="space-y-3">
              <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block">
                ⚙️ 粒子物理参数控制 (Particle Properties)
              </span>

              {/* Particle Count Slider */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-300">粒子密度 (Count)</span>
                  <span className="text-slate-400 font-bold">{config.particleCount}</span>
                </div>
                <input
                  id="slider-particle-count"
                  type="range"
                  min="10"
                  max="250"
                  step="5"
                  value={config.particleCount}
                  onChange={e => updateConfig('particleCount', parseInt(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-400 focus:outline-none"
                />
                <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                  <span>10 (稀疏)</span>
                  <span>250 (极密)</span>
                </div>
              </div>

              {/* Max Distance Slider */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-300">连线最大距离 (Max Distance)</span>
                  <span className="text-slate-400 font-bold">{config.maxDistance}px</span>
                </div>
                <input
                  id="slider-max-distance"
                  type="range"
                  min="50"
                  max="400"
                  step="5"
                  value={config.maxDistance}
                  onChange={e => updateConfig('maxDistance', parseInt(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-400 focus:outline-none"
                />
                <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                  <span>50px</span>
                  <span>400px</span>
                </div>
              </div>

              {/* Speed Multiplier Slider */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-300">粒子移动速率 (Velocity)</span>
                  <span className="text-slate-400 font-bold">{Math.round(config.speedMultiplier * 100)}%</span>
                </div>
                <input
                  id="slider-speed-multiplier"
                  type="range"
                  min="0"
                  max="3"
                  step="0.1"
                  value={config.speedMultiplier}
                  onChange={e => updateConfig('speedMultiplier', parseFloat(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-400 focus:outline-none"
                />
                <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                  <span>0% (冻结)</span>
                  <span>300% (极速)</span>
                </div>
              </div>

              {/* Particle Base Radius Slider */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-300">粒子基础半径 (Size)</span>
                  <span className="text-slate-400 font-bold">{config.particleRadius}px</span>
                </div>
                <input
                  id="slider-particle-radius"
                  type="range"
                  min="1"
                  max="12"
                  step="0.5"
                  value={config.particleRadius}
                  onChange={e => updateConfig('particleRadius', parseFloat(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-400 focus:outline-none"
                />
                <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                  <span>1px (细微)</span>
                  <span>12px (饱满)</span>
                </div>
              </div>

              {/* Line Opacity Slider */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-300">连线基础不透明度 (Line Opacity)</span>
                  <span className="text-slate-400 font-bold">{Math.round(config.lineOpacity * 100)}%</span>
                </div>
                <input
                  id="slider-line-opacity"
                  type="range"
                  min="0.1"
                  max="1.5"
                  step="0.05"
                  value={config.lineOpacity}
                  onChange={e => updateConfig('lineOpacity', parseFloat(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-400 focus:outline-none"
                />
                <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                  <span>10% (极弱)</span>
                  <span>150% (高亮)</span>
                </div>
              </div>

              {/* Line Width Slider */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-300">连线粗细 (Stroke Width)</span>
                  <span className="text-slate-400 font-bold">{config.lineWidth}px</span>
                </div>
                <input
                  id="slider-line-width"
                  type="range"
                  min="0.5"
                  max="5"
                  step="0.5"
                  value={config.lineWidth}
                  onChange={e => updateConfig('lineWidth', parseFloat(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-400 focus:outline-none"
                />
              </div>
            </div>

            {/* Divider */}
            <hr className="border-white/5 my-2" />

            {/* 3. Boundaries & Advanced features */}
            <div className="space-y-3">
              <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block">
                ⭐ 进阶功能 (Advanced Behaviors)
              </span>

              {/* Boundary Options Buttons */}
              <div className="space-y-1.5">
                <span className="text-xs text-slate-300 font-sans block">画布边界碰撞逻辑</span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    id="boundary-bounce-btn"
                    onClick={() => updateConfig('boundaryMode', 'bounce')}
                    className={`py-1.5 px-3 rounded text-xs transition-colors border ${
                      config.boundaryMode === 'bounce'
                        ? 'bg-slate-800 border-white/20 text-white font-medium'
                        : 'bg-slate-950/20 border-white/5 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    🚧 边界反弹 (Bounce)
                  </button>
                  <button
                    id="boundary-wrap-btn"
                    onClick={() => updateConfig('boundaryMode', 'wrap')}
                    className={`py-1.5 px-3 rounded text-xs transition-colors border ${
                      config.boundaryMode === 'wrap'
                        ? 'bg-slate-800 border-white/20 text-white font-medium'
                        : 'bg-slate-950/20 border-white/5 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    🔄 穿越循环 (Wrap)
                  </button>
                </div>
              </div>

              {/* Twinkle Toggle */}
              <label id="label-twinkle" className="flex items-center justify-between p-2 rounded-lg bg-slate-950/20 border border-white/5 cursor-pointer hover:bg-slate-950/40 transition-colors">
                <div className="flex flex-col">
                  <span className="text-xs text-slate-200 flex items-center gap-1.5 font-sans">
                    ✨ 开启星空微光闪烁
                  </span>
                  <span className="text-[9px] text-slate-500 font-mono mt-0.5">Stars brightness fluctuation</span>
                </div>
                <input
                  type="checkbox"
                  checked={config.twinkle}
                  onChange={e => updateConfig('twinkle', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="relative w-7 h-4 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-slate-300 after:border-slate-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-indigo-600 peer-checked:after:bg-white" />
              </label>

              {/* Click Shockwave Toggle */}
              <label id="label-shockwave" className="flex items-center justify-between p-2 rounded-lg bg-slate-950/20 border border-white/5 cursor-pointer hover:bg-slate-950/40 transition-colors">
                <div className="flex flex-col">
                  <span className="text-xs text-slate-200 flex items-center gap-1.5 font-sans">
                    💥 鼠标点击触发排斥冲击波
                  </span>
                  <span className="text-[9px] text-slate-500 font-mono mt-0.5">Expansive circular wind shockwave</span>
                </div>
                <input
                  type="checkbox"
                  checked={config.clickShockwave}
                  onChange={e => updateConfig('clickShockwave', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="relative w-7 h-4 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-slate-300 after:border-slate-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-indigo-600 peer-checked:after:bg-white" />
              </label>
            </div>

            {/* Divider */}
            <hr className="border-white/5 my-2" />

            {/* 4. Mouse interaction modes */}
            <div className="space-y-3">
              <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block">
                🖱️ 鼠标感应模式 (Mouse Interaction)
              </span>

              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { id: 'attract', label: '🧲 磁引力 (Attract)', desc: '粒子向鼠标聚集' },
                  { id: 'repel', label: '🛡️ 重力排斥 (Repel)', desc: '粒子躲避鼠标' },
                  { id: 'connect', label: '🔌 融合连线 (Connect)', desc: '鼠标作为连线节点' },
                  { id: 'none', label: '❌ 无感应 (None)', desc: '不影响粒子轨迹' }
                ].map(mode => (
                  <button
                    key={mode.id}
                    id={`mouse-mode-${mode.id}`}
                    onClick={() => updateConfig('mouseMode', mode.id as any)}
                    className={`text-left p-2 rounded border transition-all ${
                      config.mouseMode === mode.id
                        ? 'bg-slate-900 border-white/20 text-white font-medium'
                        : 'bg-slate-950/20 border-white/5 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span className="text-[11px] block">{mode.label}</span>
                    <span className="text-[9px] text-slate-500 font-sans block mt-0.5">{mode.desc}</span>
                  </button>
                ))}
              </div>

              {config.mouseMode !== 'none' && (
                <div className="space-y-3 pt-2 animate-fadeIn">
                  {/* Mouse Force Circle Radius */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-slate-300">感应作用半径</span>
                      <span className="text-slate-400 font-bold">{config.mouseRadius}px</span>
                    </div>
                    <input
                      id="slider-mouse-radius"
                      type="range"
                      min="60"
                      max="300"
                      step="10"
                      value={config.mouseRadius}
                      onChange={e => updateConfig('mouseRadius', parseInt(e.target.value))}
                      className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-400 focus:outline-none"
                    />
                  </div>

                  {/* Force ring boundary helper visualization */}
                  <label id="label-force-ring" className="flex items-center justify-between p-1.5 rounded cursor-pointer">
                    <span className="text-[11px] text-slate-400 font-mono">
                      显示鼠标力场感应光圈 (Show radius ring)
                    </span>
                    <input
                      type="checkbox"
                      checked={config.showForceRing}
                      onChange={e => updateConfig('showForceRing', e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="relative w-7 h-4 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rst:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-slate-300 after:border-slate-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-indigo-600 peer-checked:after:bg-white" />
                  </label>
                </div>
              )}
            </div>

          </div>
        )}

        {activeTab === 'explain' && (
          <div className="space-y-4 animate-fadeIn text-slate-300 text-xs leading-relaxed">
            <div className="bg-slate-950/40 border border-white/5 p-3 rounded-lg space-y-2">
              <h3 className="text-xs font-semibold text-white flex items-center gap-1.5">
                <Compass size={14} className="text-indigo-400" />
                动画核心：不断擦除，重画! (Clear & Reloop)
              </h3>
              <p>
                正如视频中大明老师幽默的总结，Canvas 制作动画的原理极其朴素：
                <strong>把原本画好的东西擦除，略微移动坐标后再重新画。</strong>
              </p>
              <p>
                在 <code>requestAnimationFrame</code> 驱动下，浏览器每秒会刷新 60 次左右（即 60 FPS）。每次渲染我们执行三个步骤：
              </p>
              <ol className="list-decimal pl-4 space-y-1 text-slate-400 font-mono text-[11px]">
                <li>调用 <code>ctx.clearRect()</code> 全屏清除画布</li>
                <li>算出粒子由于时间流逝偏移的新坐标</li>
                <li>在新坐标处重新绘制小点，并绘制符合要求的连线</li>
              </ol>
            </div>

            <div className="bg-slate-950/40 border border-border/5 p-3 rounded-lg space-y-2">
              <h3 className="text-xs font-semibold text-white flex items-center gap-1.5">
                <Zap size={14} className="text-yellow-400" />
                关键算法：距离感应与渐变连线
              </h3>
              <p>
                星空连线的精髓在于<strong>距离感应</strong>。
                我们需要计算画布上任意两点之间的欧几里得距离：d = Math.sqrt((x1-x2)^2 + (y1-y2)^2)。
              </p>
              <div className="p-2 border border-blue-500/20 bg-blue-500/5 rounded font-mono text-[11px] text-blue-300">
                连线画法逻辑：
                <br />
                - 若 d &gt; MaxDistance，则放弃连线不画
                <br />
                - 反之，连接两点，并根据距离按比例折算透明度度 Alpha = 1 - (d / MaxDistance)。
              </div>
              <p className="text-slate-400 text-[11px]">
                所以粒子靠得越近，连线越雪白明亮；粒子渐渐疏远，连线徐徐淡化直至隐形，带来了完美自然的星空丝滑效果。
              </p>
            </div>

            <div className="bg-slate-950/40 border border-border/5 p-3 rounded-lg space-y-2">
              <h3 className="text-xs font-semibold text-white flex items-center gap-1.5">
                <RefreshCw size={14} className="text-green-400" />
                时间差积分物理 (Delta-Time Update)
              </h3>
              <p>
                视频代码中运用了 <code>lastDrawTime</code>。这是高水平的物理解法！
                直接用帧数累加坐标会导致在不同刷新率屏幕（如 60Hz vs 144Hz）上速度截然不同。使用 <code>(Date.now() - lastDrawTime) / 1000</code> 作为时间偏移量乘以配速秒级乘数，就可以写出完全<strong>设备无关、帧率自适应</strong>的超完美流畅运动逻辑！
              </p>
            </div>
          </div>
        )}

        {activeTab === 'code' && (
          <div className="space-y-3 animate-fadeIn">
            <div className="text-xs text-slate-400 leading-relaxed font-sans mb-1">
              以下是视频中讲解的星空动画原生高阶类设计的核心精髓代码。你可以对比左右参数观察其核心逻辑：
            </div>

            {/* Code Block */}
            <div className="relative rounded-lg overflow-hidden bg-[#030408] border border-white/5 font-mono text-[11px] p-3 text-emerald-300 overflow-x-auto space-y-4">
              <div>
                <span className="text-purple-400 font-bold block">// 1. 基础粒子宿主点 Class Point</span>
                <span className="text-slate-500">// 包含初始速度、朝向以及时间自适应的位置更替运算</span>
                <pre className="text-slate-300 mt-1 whitespace-pre">
{`class Point {
  constructor() {
    this.r = 6; // 半径
    this.x = getRandom(0, cvs.width - this.r / 2);
    this.y = getRandom(0, cvs.height - this.r / 2);
    this.xSpeed = 50; // 秒级物理像素移动速度
    this.ySpeed = 50;
    this.xDirection = Math.random() > 0.5 ? 1 : -1;
    this.yDirection = Math.random() > 0.5 ? 1 : -1;
    this.lastDrawTime = null;
  }

  draw() {
    // 物理运动: 计算delta时间差偏移坐标
    if (this.lastDrawTime) {
      const dTime = (Date.now() - this.lastDrawTime) / 1000;
      this.x += this.xSpeed * dTime * this.xDirection;
      this.y += this.ySpeed * dTime * this.yDirection;
      
      // 边界弹性反弹
      if (this.x - this.r <= 0 || this.x + this.r >= cvs.width) {
        this.xDirection *= -1;
      }
      if (this.y - this.r <= 0 || this.y + this.r >= cvs.height) {
        this.yDirection *= -1;
      }
    }
    this.lastDrawTime = Date.now();

    // 在新坐标绘制圆形
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r, 0, 2 * Math.PI);
    ctx.fillStyle = 'rgb(200, 200, 200)';
    ctx.fill();
  }
}`}
                </pre>
              </div>

              <div className="border-t border-white/5 pt-3">
                <span className="text-purple-400 font-bold block">// 2. 画网格连线主函数 Class Graph</span>
                <span className="text-slate-500">// 循环点组、按毕达哥拉斯定理求绝对距离并渲染半透明线</span>
                <pre className="text-slate-300 mt-1 whitespace-pre">
{`class Graph {
  constructor(pointNumber = 30, maxDis = 500) {
    this.points = new Array(pointNumber).fill(0).map(() => new Point());
    this.maxDis = maxDis;
  }

  draw() {
    // 关键步骤: 绘制新一帧前先清空画布
    ctx.clearRect(0, 0, cvs.width, cvs.height);

    for (let i = 0; i < this.points.length; i++) {
      const p1 = this.points[i];
      p1.draw(); // 刷新坐标并画点

      for (let j = i + 1; j < this.points.length; j++) {
        const p2 = this.points[j];
        // 计算两点之间的距离
        const d = Math.sqrt(
          Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2)
        );

        // 如果超出最大感应距离则略过
        if (d > this.maxDis) {
          continue;
        }

        // 以比例折算颜色不透明度
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.closePath();
        ctx.strokeStyle = \`rgba(200, 200, 200, \${1 - d / this.maxDis})\`;
        ctx.stroke();
      }
    }
  }
}`}
                </pre>
              </div>
            </div>
          </div>
        )}
      </div>
      
      {/* Footer credits / Interactive Controls */}
      <div className="p-3 border-t border-white/5 bg-[#08090d] flex items-center justify-between shrink-0 text-[10px] text-slate-500 font-mono">
        <span>AI Studio 3.5 Engine</span>
        <span>大明老师大师课 · 精简重构版</span>
      </div>
    </div>
  );
}
