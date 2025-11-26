import type { OscillatorType, NoiseType, FilterType } from '../audio/AudioManager';

export interface TinnitusPreset {
  id: string;
  name: string;
  emoji: string;
  description: string;
  // Source configuration
  oscillatorEnabled: boolean;
  noiseEnabled: boolean;
  oscillatorType?: OscillatorType;
  noiseType?: NoiseType;
  // Frequency settings
  frequency?: number;
  // Filter settings (for noise)
  filterType?: FilterType;
  filterFrequency?: number;
  filterQ?: number;
  // Vibrato settings (for oscillator)
  vibratoEnabled: boolean;
  vibratoRate?: number;
  vibratoDepth?: number;
  // Modulation settings
  isModulationEnabled: boolean;
  modulationRate?: number;
  modulationDepth?: number;
  // Volume defaults
  oscillatorVolume?: number;
  noiseVolume?: number;
}

export const tinnitusPresets: TinnitusPreset[] = [
  {
    id: 'cicada',
    name: '蝉鸣/尖哨声',
    emoji: '🦗',
    description: '高频尖锐的声音，类似蝉鸣或哨声',
    oscillatorEnabled: true,
    noiseEnabled: false,
    oscillatorType: 'sine',
    frequency: 8000,
    vibratoEnabled: true,
    vibratoRate: 15,
    vibratoDepth: 50,
    isModulationEnabled: false,
    oscillatorVolume: 50,
  },
  {
    id: 'current',
    name: '电流声',
    emoji: '⚡',
    description: '典型的电流声，带有锯齿感',
    oscillatorEnabled: true,
    noiseEnabled: false,
    oscillatorType: 'sawtooth',
    frequency: 4000,
    vibratoEnabled: false,
    isModulationEnabled: false,
    oscillatorVolume: 50,
  },
  {
    id: 'hissing',
    name: '嘶嘶声/喷气声',
    emoji: '🌊',
    description: '高频嘶嘶声，类似白噪声或喷气声',
    oscillatorEnabled: false,
    noiseEnabled: true,
    noiseType: 'white',
    filterType: 'highpass',
    filterFrequency: 4000,
    filterQ: 1,
    vibratoEnabled: false,
    isModulationEnabled: false,
    noiseVolume: 50,
  },
  {
    id: 'rumbling',
    name: '引擎轰鸣',
    emoji: '🚜',
    description: '低频轰鸣声，类似引擎或低沉的嗡嗡声',
    oscillatorEnabled: false,
    noiseEnabled: true,
    noiseType: 'brown',
    filterType: 'lowpass',
    filterFrequency: 300,
    filterQ: 1,
    vibratoEnabled: false,
    isModulationEnabled: false,
    noiseVolume: 50,
  },
  {
    id: 'ringing',
    name: '叮当声',
    emoji: '🔔',
    description: '中频叮当声，带有缓慢的脉动感',
    oscillatorEnabled: true,
    noiseEnabled: false,
    oscillatorType: 'triangle',
    frequency: 1000,
    vibratoEnabled: false,
    isModulationEnabled: true,
    modulationRate: 2,
    modulationDepth: 0.3,
    oscillatorVolume: 50,
  },
  {
    id: 'pure-tone-high',
    name: '高频纯音',
    emoji: '🔊',
    description: '稳定、无调制的高频纯音，常见于听力损失相关的耳鸣',
    oscillatorEnabled: true,
    noiseEnabled: false,
    oscillatorType: 'sine',
    frequency: 6000,
    vibratoEnabled: false,
    isModulationEnabled: false,
    oscillatorVolume: 50,
  },
  {
    id: 'narrow-band',
    name: '窄带噪声',
    emoji: '📻',
    description: '中心频率集中的噪声，常用于耳鸣匹配检查',
    oscillatorEnabled: false,
    noiseEnabled: true,
    noiseType: 'white',
    filterType: 'bandpass',
    filterFrequency: 4000,
    filterQ: 10,
    vibratoEnabled: false,
    isModulationEnabled: false,
    noiseVolume: 50,
  },
  {
    id: 'pulsatile',
    name: '搏动性耳鸣',
    emoji: '💓',
    description: '与心跳同步的低频搏动声，模拟血管性耳鸣',
    oscillatorEnabled: false,
    noiseEnabled: true,
    noiseType: 'brown',
    filterType: 'lowpass',
    filterFrequency: 200,
    filterQ: 1,
    vibratoEnabled: false,
    isModulationEnabled: true,
    modulationRate: 1.2,
    modulationDepth: 0.8,
    noiseVolume: 60,
  },
  {
    id: 'static-noise',
    name: '电视雪花声',
    emoji: '📺',
    description: '宽频带的静电杂音',
    oscillatorEnabled: false,
    noiseEnabled: true,
    noiseType: 'pink',
    filterType: 'lowpass',
    filterFrequency: 10000,
    filterQ: 0.1,
    vibratoEnabled: false,
    isModulationEnabled: false,
    noiseVolume: 50,
  },
  {
    id: 'roaring',
    name: '低频咆哮',
    emoji: '🦁',
    description: '深沉的低频轰鸣声，常见于梅尼埃病',
    oscillatorEnabled: false,
    noiseEnabled: true,
    noiseType: 'brown',
    filterType: 'lowpass',
    filterFrequency: 150,
    filterQ: 2,
    vibratoEnabled: false,
    isModulationEnabled: true,
    modulationRate: 0.5,
    modulationDepth: 0.2,
    noiseVolume: 60,
  },
  {
    id: 'clinical-warble',
    name: '临床颤音',
    emoji: '🎵',
    description: '标准临床颤音，使用频率调制减少驻波效应，常用于听力测试',
    oscillatorEnabled: true,
    noiseEnabled: false,
    oscillatorType: 'sine',
    frequency: 1000,
    vibratoEnabled: true,
    vibratoRate: 5,
    vibratoDepth: 10,
    isModulationEnabled: false,
    oscillatorVolume: 50,
  },
  {
    id: 'clinical-pulsed',
    name: '临床脉冲音',
    emoji: '💓',
    description: '标准临床脉冲音，使用幅度调制产生间断信号，用于避免听觉适应',
    oscillatorEnabled: true,
    noiseEnabled: false,
    oscillatorType: 'sine',
    frequency: 1000,
    vibratoEnabled: false,
    isModulationEnabled: true,
    modulationRate: 2.5,
    modulationDepth: 1.0,
    oscillatorVolume: 50,
  },
  {
    id: 'clinical-narrowband',
    name: '临床窄带噪声',
    emoji: '📊',
    description: '标准临床窄带噪声，用于特定频率的耳鸣匹配检查',
    oscillatorEnabled: false,
    noiseEnabled: true,
    noiseType: 'white',
    filterType: 'bandpass',
    filterFrequency: 4000,
    filterQ: 10,
    vibratoEnabled: false,
    isModulationEnabled: false,
    noiseVolume: 50,
  },
];
