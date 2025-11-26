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
];

