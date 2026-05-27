export interface VisualConfig {
  particleCount: number;
  maxDistance: number;
  speedMultiplier: number;
  particleRadius: number;
  lineOpacity: number;
  lineWidth: number;
  themeId: string;
  mouseMode: 'attract' | 'repel' | 'connect' | 'none';
  mouseRadius: number;
  boundaryMode: 'bounce' | 'wrap';
  twinkle: boolean; // Randomly fluctuating star brightness
  showForceRing: boolean; // Show the range circle of mouse influence
  clickShockwave: boolean; // Push particles back on mouse click
}

export interface ColorPreset {
  id: string;
  name: string;
  canvasBg: string; // Tailwind class
  customBgStyle?: string; // CSS value for deep backgrounds
  particleColor: string; // RGB string for canvas drawing
  lineColor: string; // RGB string for canvas drawing
  accentColor: string; // CSS/Tailwind color for controls
  description: string;
}

export const COLOR_PRESETS: ColorPreset[] = [
  {
    id: 'classic',
    name: '经典星空 (Classic Gray)',
    canvasBg: 'bg-[#0f111a]',
    customBgStyle: '#0a0c14',
    particleColor: '200, 200, 220',
    lineColor: '200, 200, 220',
    accentColor: '#9ca3af',
    description: '视频中的经典灰白连线，纯粹而质朴。'
  },
  {
    id: 'nebula',
    name: '深隧星云 (Space Nebula)',
    canvasBg: 'bg-[#03001e]',
    customBgStyle: 'radial-gradient(circle at center, #1b0047 0%, #030012 100%)',
    particleColor: '147, 197, 253', // blue-300
    lineColor: '168, 85, 247', // purple-500
    accentColor: '#a855f7',
    description: '迷幻深紫色星云，搭配冰蓝色粒子与紫罗兰连线。'
  },
  {
    id: 'solar',
    name: '日光风暴 (Solar Flare)',
    canvasBg: 'bg-[#150d03]',
    customBgStyle: 'radial-gradient(circle at center, #2e1200 0%, #0c0500 100%)',
    particleColor: '253, 186, 116', // orange-300
    lineColor: '234, 110, 4', // amber-600
    accentColor: '#fdba74',
    description: '炙热的恒星碎片，耀眼的琥珀色与黄金脉络。'
  },
  {
    id: 'cyberpunk',
    name: '赛博霓虹 (Cyber Neon)',
    canvasBg: 'bg-[#000000]',
    customBgStyle: '#050508',
    particleColor: '244, 63, 127', // neon pink
    lineColor: '5, 213, 250', // neon teal
    accentColor: '#f43f7e',
    description: '高反差黑夜，荧光粉粒子与迷幻青绿电网。'
  },
  {
    id: 'aurora',
    name: '极光之境 (Aurora Mint)',
    canvasBg: 'bg-[#011612]',
    customBgStyle: 'radial-gradient(circle at top right, #022c22 0%, #010f0f 100%)',
    particleColor: '110, 231, 183', // emerald-300
    lineColor: '16, 185, 129', // emerald-500
    accentColor: '#34d399',
    description: '清冷神秘的北极光色调，莹莹薄荷微光。'
  },
  {
    id: 'minimal-light',
    name: '柔和浅黛 (Soft Linen)',
    canvasBg: 'bg-[#f4f4f7]',
    customBgStyle: '#f4f4f7',
    particleColor: '43, 45, 66', // dark grey
    lineColor: '141, 153, 174', // slate-400
    accentColor: '#2b2d42',
    description: '高雅舒适的白昼模式，素雅的墨色轨迹。'
  }
];
