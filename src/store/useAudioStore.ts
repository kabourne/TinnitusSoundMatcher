import { create } from 'zustand';
import { audioManager, type OscillatorType, type NoiseType } from '../audio/AudioManager';

interface AudioState {
  isInitialized: boolean;
  isPlaying: boolean;
  
  // Core params
  volume: number; // UI representation (0-100)
  frequency: number;
  sourceType: 'oscillator' | 'noise';
  oscillatorType: OscillatorType;
  noiseType: NoiseType;
  
  // Modulation
  isModulationEnabled: boolean;
  modulationRate: number;
  modulationDepth: number;

  // Panning
  pan: number; 

  // Calibration
  calibrationThresholdDb: number | null; // The dB value considered "0 dB SL"

  // Actions
  initializeAudio: () => Promise<void>;
  togglePlay: () => void;
  stop: () => void;
  
  // Volume Handling
  setVolume: (val: number) => void; // Sets relative volume based on calibration
  setAbsoluteVolumeDb: (db: number) => void; // For calibration step use only
  setCalibrationThreshold: (db: number) => void;

  setFrequency: (val: number) => void;
  setSourceType: (type: 'oscillator' | 'noise') => void;
  setOscillatorType: (type: OscillatorType) => void;
  setNoiseType: (type: NoiseType) => void;
  setModulationEnabled: (enabled: boolean) => void;
  setModulationRate: (rate: number) => void;
  setModulationDepth: (depth: number) => void;
  setPan: (pan: number) => void;
  
  playTestTone: (pan: number) => void;
}

export const useAudioStore = create<AudioState>((set, get) => ({
  isInitialized: false,
  isPlaying: false,
  volume: 50, // Default relative volume
  frequency: 1000,
  sourceType: 'oscillator',
  oscillatorType: 'sine',
  noiseType: 'white',
  
  isModulationEnabled: false,
  modulationRate: 5,
  modulationDepth: 0.5,

  pan: 0,
  calibrationThresholdDb: null,

  initializeAudio: async () => {
    await audioManager.initialize();
    set({ isInitialized: true });
  },

  togglePlay: () => {
    const { isPlaying, sourceType, oscillatorType, noiseType, frequency } = get();
    const { isModulationEnabled, modulationRate, modulationDepth, pan, volume, calibrationThresholdDb } = get();
    
    if (isPlaying) {
      audioManager.stopAll();
      set({ isPlaying: false });
    } else {
      if (sourceType === 'oscillator') {
        audioManager.startOscillator(oscillatorType, frequency);
      } else {
        audioManager.startNoise(noiseType);
      }
      audioManager.setModulation(isModulationEnabled, modulationRate, modulationDepth);
      audioManager.setPan(pan);
      
      // Calculate volume based on calibration
      // If calibrated: output = threshold + (volume_slider_0_to_100 mapped to dB range)
      // Let's say max added volume is +60dB over threshold.
      // if vol=0 -> silent (handle separately)
      // if vol=1 -> threshold
      // if vol=100 -> threshold + 60dB
      
      const threshold = calibrationThresholdDb ?? -60; // Default fallback
      let targetDb = -Infinity;
      
      if (volume > 0) {
         // Linear map 0-100 to 0-80 dB range above threshold?
         // Standard audiometry: 0 to 120 dB HL.
         // Let's say slider 0-100 represents 0 dB SL to 60 dB SL.
         const sl = (volume / 100) * 60; // 0 to 60 range
         targetDb = threshold + sl;
      }
      
      audioManager.setMasterVolumeDb(targetDb);
      
      set({ isPlaying: true });
    }
  },
  
  stop: () => {
    audioManager.stopAll();
    set({ isPlaying: false });
  },

  setVolume: (val) => {
    const { calibrationThresholdDb } = get();
    const threshold = calibrationThresholdDb ?? -60;
    let targetDb = -Infinity;
    
    if (val > 0) {
       // Map 0-100 relative to threshold
       // Example: 0 = 0 dB SL (just audible), 100 = 60 dB SL (loud)
       // Actually, usually 0 on UI slider might mean "Silent/Off" or "0 SL".
       // Let's make UI slider 0 be 0 dB SL.
       const sl = (val / 100) * 80; // Allow up to 80dB over threshold? Careful. 
       // Let's stick to 60dB dynamic range for safety.
       targetDb = threshold + ((val / 100) * 60);
    }
    
    // Clamp to 0dB max to prevent clipping
    if (targetDb > 0) targetDb = 0;

    audioManager.setMasterVolumeDb(targetDb);
    set({ volume: val });
  },
  
  setAbsoluteVolumeDb: (db) => {
    // Used strictly during calibration
    audioManager.setMasterVolumeDb(db);
  },
  
  setCalibrationThreshold: (db) => {
    set({ calibrationThresholdDb: db });
  },

  setFrequency: (val) => {
    audioManager.updateFrequency(val);
    set({ frequency: val });
  },

  setSourceType: (type) => {
    const { isPlaying } = get();
    if (isPlaying) {
      if (type === 'oscillator') {
        audioManager.startOscillator(get().oscillatorType, get().frequency);
      } else {
        audioManager.startNoise(get().noiseType);
      }
    }
    set({ sourceType: type });
  },

  setOscillatorType: (type) => {
    const { isPlaying, sourceType } = get();
    if (isPlaying && sourceType === 'oscillator') {
      audioManager.setOscillatorType(type);
    }
    set({ oscillatorType: type });
  },

  setNoiseType: (type) => {
    const { isPlaying, sourceType } = get();
    if (isPlaying && sourceType === 'noise') {
      audioManager.startNoise(type);
    }
    set({ noiseType: type });
  },
  
  setModulationEnabled: (enabled) => {
    const { modulationRate, modulationDepth } = get();
    audioManager.setModulation(enabled, modulationRate, modulationDepth);
    set({ isModulationEnabled: enabled });
  },
  
  setModulationRate: (rate) => {
    const { isModulationEnabled, modulationDepth } = get();
    if (isModulationEnabled) {
      audioManager.setModulation(true, rate, modulationDepth);
    }
    set({ modulationRate: rate });
  },
  
  setModulationDepth: (depth) => {
    const { isModulationEnabled, modulationRate } = get();
    if (isModulationEnabled) {
      audioManager.setModulation(true, modulationRate, depth);
    }
    set({ modulationDepth: depth });
  },
  
  setPan: (pan) => {
    audioManager.setPan(pan);
    set({ pan });
  },
  
  playTestTone: (pan: number) => {
    audioManager.stopAll();
    audioManager.setPan(pan);
    audioManager.setModulation(false);
    audioManager.setMasterVolumeDb(-20); // Comfortable volume for check
    
    audioManager.startOscillator('sine', 440);
    set({ isPlaying: true, pan });
    
    setTimeout(() => {
      audioManager.stopAll();
      set({ isPlaying: false });
    }, 500);
  }
}));
