import { create } from 'zustand';
import { audioManager, type OscillatorType, type NoiseType, type FilterType } from '../audio/AudioManager';
import type { TinnitusPreset } from '../data/tinnitusPresets';

interface AudioState {
  isInitialized: boolean;
  isPlaying: boolean;
  
  // Core params (legacy - kept for backward compatibility)
  volume: number; // UI representation (0-100) - master volume
  frequency: number;
  sourceType: 'oscillator' | 'noise'; // legacy - kept for compatibility
  oscillatorType: OscillatorType;
  noiseType: NoiseType;
  
  // Mixer: Individual source control
  oscillatorEnabled: boolean;
  noiseEnabled: boolean;
  oscillatorVolume: number; // 0-100
  noiseVolume: number; // 0-100
  
  // Filter (for noise)
  filterType: FilterType;
  filterFrequency: number;
  filterQ: number;
  
  // Vibrato (FM for oscillator)
  vibratoEnabled: boolean;
  vibratoRate: number;
  vibratoDepth: number; // in Hz
  
  // Modulation (AM)
  isModulationEnabled: boolean;
  modulationRate: number;
  modulationDepth: number;
  
  // Effects
  distortionAmount: number; // 0-1
  reverbMix: number; // 0-1

  // Panning
  pan: number; 

  // Calibration
  calibrationThresholdDb: number | null; // The dB value considered "0 dB SL"

  // Clinical Tests
  mmlVolume: number | null; // Minimum Masking Level (0-100)
  riResult: 'disappeared' | 'partial' | 'unchanged' | 'worsened' | null; // Residual Inhibition result

  // Actions
  initializeAudio: () => Promise<void>;
  togglePlay: () => Promise<void>;
  stop: () => void;
  
  // Volume Handling
  setVolume: (val: number) => void; // Sets relative volume based on calibration (master)
  setAbsoluteVolumeDb: (db: number) => void; // For calibration step use only
  setCalibrationThreshold: (db: number) => void;

  setFrequency: (val: number) => void;
  setSourceType: (type: 'oscillator' | 'noise') => void; // legacy
  setOscillatorType: (type: OscillatorType) => void;
  setNoiseType: (type: NoiseType) => void;
  
  // Mixer controls
  setOscillatorEnabled: (enabled: boolean) => void;
  setNoiseEnabled: (enabled: boolean) => void;
  setOscillatorVolume: (val: number) => void; // 0-100
  setNoiseVolume: (val: number) => void; // 0-100
  
  // Filter controls
  setFilterType: (type: FilterType) => void;
  setFilterFrequency: (freq: number) => void;
  setFilterQ: (q: number) => void;
  
  // Vibrato controls
  setVibratoEnabled: (enabled: boolean) => void;
  setVibratoRate: (rate: number) => void;
  setVibratoDepth: (depth: number) => void;
  
  // Modulation (AM)
  setModulationEnabled: (enabled: boolean) => void;
  setModulationRate: (rate: number) => void;
  setModulationDepth: (depth: number) => void;
  
  // Effects
  setDistortionAmount: (amount: number) => void; // 0-1
  setReverbMix: (mix: number) => void; // 0-1
  
  setPan: (pan: number) => void;
  
  playTestTone: (pan: number) => void;
  
  // Frequency-specific calibration
  recalibrateAtCurrentFrequency: () => void;
  
  // Preset application
  applyPreset: (preset: TinnitusPreset) => void;
  
  // Clinical Tests
  setMmlVolume: (volume: number | null) => void;
  setRiResult: (result: 'disappeared' | 'partial' | 'unchanged' | 'worsened' | null) => void;
}

export const useAudioStore = create<AudioState>((set, get) => ({
  isInitialized: false,
  isPlaying: false,
  volume: 50, // Default relative volume (master)
  frequency: 1000,
  sourceType: 'oscillator', // legacy
  oscillatorType: 'sine',
  noiseType: 'white',
  
  // Mixer
  oscillatorEnabled: true,
  noiseEnabled: false,
  oscillatorVolume: 50,
  noiseVolume: 50,
  
  // Filter
  filterType: 'bandpass',
  filterFrequency: 1000,
  filterQ: 1,
  
  // Vibrato
  vibratoEnabled: false,
  vibratoRate: 5,
  vibratoDepth: 10,
  
  // Modulation (AM)
  isModulationEnabled: false,
  modulationRate: 5,
  modulationDepth: 0.5,
  
  // Effects
  distortionAmount: 0,
  reverbMix: 0,

  pan: 0,
  calibrationThresholdDb: null,
  
  // Clinical Tests
  mmlVolume: null,
  riResult: null,

  initializeAudio: async () => {
    try {
      await audioManager.initialize();
      set({ isInitialized: true });
    } catch (error) {
      console.error('Failed to initialize audio:', error);
      // Could add error state here if needed
      throw error; // Re-throw to allow UI to handle
    }
  },

  togglePlay: async () => {
    // Ensure AudioContext is running before trying to play
    try {
      await audioManager.initialize();
    } catch (err) {
      console.warn('Could not initialize audio context:', err);
    }

    const { isPlaying, oscillatorEnabled, noiseEnabled, oscillatorType, noiseType, frequency } = get();
    const { 
      isModulationEnabled, modulationRate, modulationDepth, 
      vibratoEnabled, vibratoRate, vibratoDepth,
      filterType, filterFrequency, filterQ,
      distortionAmount, reverbMix,
      pan, volume, calibrationThresholdDb,
      oscillatorVolume, noiseVolume
    } = get();
    
    if (isPlaying) {
      audioManager.stopAll();
      set({ isPlaying: false });
    } else {
      // Ensure at least one source is enabled
      if (!oscillatorEnabled && !noiseEnabled) {
        // If both are disabled, enable oscillator by default
        set({ oscillatorEnabled: true });
      }
      
      const finalOscEnabled = oscillatorEnabled || (!oscillatorEnabled && !noiseEnabled);
      const finalNoiseEnabled = noiseEnabled;
      
      // Start enabled sources
      if (finalOscEnabled) {
        audioManager.startOscillator(oscillatorType, frequency);
        // Set volume immediately after starting
        const vol = oscillatorVolume / 100;
        audioManager.setOscillatorVolume(vol);
        audioManager.setVibrato(vibratoEnabled, vibratoRate, vibratoDepth);
      }
      
      if (finalNoiseEnabled) {
        audioManager.startNoise(noiseType);
        // Set volume immediately after starting
        const vol = noiseVolume / 100;
        audioManager.setNoiseVolume(vol);
        audioManager.setFilterProperties(filterFrequency, filterType, filterQ);
      }
      
      // Apply modulation and effects
      audioManager.setModulation(isModulationEnabled, modulationRate, modulationDepth);
      audioManager.setDistortion(distortionAmount);
      audioManager.setReverb(reverbMix);
      audioManager.setPan(pan);
      
      // Calculate master volume based on calibration
      const threshold = calibrationThresholdDb ?? -60;
      let targetDb = -Infinity;
      
      if (volume > 0) {
        const sl = (volume / 100) * 60;
        targetDb = threshold + sl;
      }
      
      audioManager.setMasterVolumeDb(targetDb);
      
      set({ isPlaying: true, oscillatorEnabled: finalOscEnabled });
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
    const { isPlaying, oscillatorEnabled } = get();
    set({ frequency: val });
    if (isPlaying && oscillatorEnabled) {
      audioManager.updateFrequency(val);
    }
  },

  setSourceType: (type) => {
    // Legacy method - now maps to mixer controls
    const { isPlaying } = get();
    if (type === 'oscillator') {
      set({ oscillatorEnabled: true, noiseEnabled: false, sourceType: type });
      if (isPlaying) {
        audioManager.stopNoise();
        audioManager.startOscillator(get().oscillatorType, get().frequency);
        audioManager.setOscillatorVolume(get().oscillatorVolume / 100);
      }
    } else {
      set({ oscillatorEnabled: false, noiseEnabled: true, sourceType: type });
      if (isPlaying) {
        audioManager.stopOscillator();
        audioManager.startNoise(get().noiseType);
        audioManager.setNoiseVolume(get().noiseVolume / 100);
      }
    }
  },
  
  // Mixer controls
  setOscillatorEnabled: (enabled) => {
    const { isPlaying, oscillatorType, frequency, oscillatorVolume } = get();
    set({ oscillatorEnabled: enabled });
    if (isPlaying) {
      if (enabled) {
        audioManager.startOscillator(oscillatorType, frequency);
        audioManager.setOscillatorVolume(oscillatorVolume / 100);
      } else {
        audioManager.stopOscillator();
      }
    }
  },
  
  setNoiseEnabled: (enabled) => {
    const { isPlaying, noiseType, noiseVolume, filterType, filterFrequency, filterQ } = get();
    set({ noiseEnabled: enabled });
    if (isPlaying) {
      if (enabled) {
        audioManager.startNoise(noiseType);
        audioManager.setNoiseVolume(noiseVolume / 100);
        audioManager.setFilterProperties(filterFrequency, filterType, filterQ);
      } else {
        audioManager.stopNoise();
      }
    }
  },
  
  setOscillatorVolume: (val) => {
    const { isPlaying, oscillatorEnabled } = get();
    set({ oscillatorVolume: val });
    if (isPlaying && oscillatorEnabled) {
      audioManager.setOscillatorVolume(val / 100);
    }
  },
  
  setNoiseVolume: (val) => {
    const { isPlaying, noiseEnabled } = get();
    set({ noiseVolume: val });
    if (isPlaying && noiseEnabled) {
      audioManager.setNoiseVolume(val / 100);
    }
  },
  
  // Filter controls
  setFilterType: (type) => {
    const { isPlaying, noiseEnabled, filterFrequency, filterQ } = get();
    set({ filterType: type });
    if (isPlaying && noiseEnabled) {
      audioManager.setFilterProperties(filterFrequency, type, filterQ);
    }
  },
  
  setFilterFrequency: (freq) => {
    const { isPlaying, noiseEnabled, filterType, filterQ } = get();
    set({ filterFrequency: freq });
    if (isPlaying && noiseEnabled) {
      audioManager.setFilterProperties(freq, filterType, filterQ);
    }
  },
  
  setFilterQ: (q) => {
    const { isPlaying, noiseEnabled, filterType, filterFrequency } = get();
    set({ filterQ: q });
    if (isPlaying && noiseEnabled) {
      audioManager.setFilterProperties(filterFrequency, filterType, q);
    }
  },
  
  // Vibrato controls
  setVibratoEnabled: (enabled) => {
    const { isPlaying, oscillatorEnabled, vibratoRate, vibratoDepth } = get();
    set({ vibratoEnabled: enabled });
    if (isPlaying && oscillatorEnabled) {
      audioManager.setVibrato(enabled, vibratoRate, vibratoDepth);
    }
  },
  
  setVibratoRate: (rate) => {
    const { isPlaying, oscillatorEnabled, vibratoEnabled, vibratoDepth } = get();
    set({ vibratoRate: rate });
    if (isPlaying && oscillatorEnabled && vibratoEnabled) {
      audioManager.setVibrato(true, rate, vibratoDepth);
    }
  },
  
  setVibratoDepth: (depth) => {
    const { isPlaying, oscillatorEnabled, vibratoEnabled, vibratoRate } = get();
    set({ vibratoDepth: depth });
    if (isPlaying && oscillatorEnabled && vibratoEnabled) {
      audioManager.setVibrato(true, vibratoRate, depth);
    }
  },

  setOscillatorType: (type) => {
    const { isPlaying, oscillatorEnabled, frequency, oscillatorVolume } = get();
    set({ oscillatorType: type });
    if (isPlaying && oscillatorEnabled) {
      // Need to restart to change type
      audioManager.stopOscillator();
      audioManager.startOscillator(type, frequency);
      audioManager.setOscillatorVolume(oscillatorVolume / 100);
    }
  },

  setNoiseType: (type) => {
    const { isPlaying, noiseEnabled, noiseVolume, filterType, filterFrequency, filterQ } = get();
    set({ noiseType: type });
    if (isPlaying && noiseEnabled) {
      // Need to restart to change type
      audioManager.stopNoise();
      audioManager.startNoise(type);
      audioManager.setNoiseVolume(noiseVolume / 100);
      audioManager.setFilterProperties(filterFrequency, filterType, filterQ);
    }
  },
  
  setModulationEnabled: (enabled) => {
    const { isPlaying, modulationRate, modulationDepth } = get();
    set({ isModulationEnabled: enabled });
    if (isPlaying) {
      audioManager.setModulation(enabled, modulationRate, modulationDepth);
    }
  },
  
  setModulationRate: (rate) => {
    const { isPlaying, isModulationEnabled, modulationDepth } = get();
    set({ modulationRate: rate });
    if (isPlaying && isModulationEnabled) {
      audioManager.setModulation(true, rate, modulationDepth);
    }
  },
  
  setModulationDepth: (depth) => {
    const { isPlaying, isModulationEnabled, modulationRate } = get();
    set({ modulationDepth: depth });
    if (isPlaying && isModulationEnabled) {
      audioManager.setModulation(true, modulationRate, depth);
    }
  },
  
  // Effects
  setDistortionAmount: (amount) => {
    const { isPlaying } = get();
    set({ distortionAmount: amount });
    if (isPlaying) {
      audioManager.setDistortion(amount);
    }
  },
  
  setReverbMix: (mix) => {
    const { isPlaying } = get();
    set({ reverbMix: mix });
    if (isPlaying) {
      audioManager.setReverb(mix);
    }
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
    audioManager.setOscillatorVolume(0.5); // Set oscillator volume to hear the tone
    set({ isPlaying: true, pan });
    
    setTimeout(() => {
      audioManager.stopAll();
      set({ isPlaying: false });
    }, 500);
  },
  
  recalibrateAtCurrentFrequency: () => {
    const { volume, calibrationThresholdDb } = get();
    const threshold = calibrationThresholdDb ?? -60;
    
    // Calculate current absolute dB based on relative volume
    // volume is 0-100, mapped to 0-60 dB SL
    const currentAbsoluteDb = threshold + ((volume / 100) * 60);
    
    // Clamp to safe range
    const safeDb = Math.max(-100, Math.min(0, currentAbsoluteDb));
    
    // Update calibration threshold to current absolute level
    set({ calibrationThresholdDb: safeDb });
    
    // Reset volume slider to 0 (representing 0 dB SL at this frequency)
    set({ volume: 0 });
    
    // Update audio engine to reflect new threshold (0 dB SL = threshold)
    audioManager.setMasterVolumeDb(safeDb);
  },
  
  applyPreset: (preset) => {
    const { isPlaying } = get();
    
    // Batch update all state values from preset
    const updates: Partial<AudioState> = {};
    
    // Source configuration
    if (preset.oscillatorEnabled !== undefined) {
      updates.oscillatorEnabled = preset.oscillatorEnabled;
    }
    if (preset.noiseEnabled !== undefined) {
      updates.noiseEnabled = preset.noiseEnabled;
    }
    
    // Oscillator settings
    if (preset.oscillatorType !== undefined) {
      updates.oscillatorType = preset.oscillatorType;
    }
    if (preset.oscillatorVolume !== undefined) {
      updates.oscillatorVolume = preset.oscillatorVolume;
    }
    
    // Noise settings
    if (preset.noiseType !== undefined) {
      updates.noiseType = preset.noiseType;
    }
    if (preset.noiseVolume !== undefined) {
      updates.noiseVolume = preset.noiseVolume;
    }
    
    // Frequency
    if (preset.frequency !== undefined) {
      updates.frequency = preset.frequency;
    }
    
    // Filter settings
    if (preset.filterType !== undefined) {
      updates.filterType = preset.filterType;
    }
    if (preset.filterFrequency !== undefined) {
      updates.filterFrequency = preset.filterFrequency;
    }
    if (preset.filterQ !== undefined) {
      updates.filterQ = preset.filterQ;
    }
    
    // Vibrato settings
    if (preset.vibratoEnabled !== undefined) {
      updates.vibratoEnabled = preset.vibratoEnabled;
    }
    if (preset.vibratoRate !== undefined) {
      updates.vibratoRate = preset.vibratoRate;
    }
    if (preset.vibratoDepth !== undefined) {
      updates.vibratoDepth = preset.vibratoDepth;
    }
    
    // Modulation settings
    if (preset.isModulationEnabled !== undefined) {
      updates.isModulationEnabled = preset.isModulationEnabled;
    }
    if (preset.modulationRate !== undefined) {
      updates.modulationRate = preset.modulationRate;
    }
    if (preset.modulationDepth !== undefined) {
      updates.modulationDepth = preset.modulationDepth;
    }
    
    // Update state
    set(updates);
    
    // If playing, immediately apply changes to audio engine
    if (isPlaying) {
      const state = get();
      
      // Handle oscillator
      if (preset.oscillatorEnabled !== undefined) {
        if (preset.oscillatorEnabled) {
          audioManager.startOscillator(
            preset.oscillatorType ?? state.oscillatorType,
            preset.frequency ?? state.frequency
          );
          audioManager.setOscillatorVolume((preset.oscillatorVolume ?? state.oscillatorVolume) / 100);
          // Apply vibrato settings from preset
          const vibratoEnabled = preset.vibratoEnabled ?? state.vibratoEnabled;
          audioManager.setVibrato(
            vibratoEnabled,
            preset.vibratoRate ?? state.vibratoRate,
            preset.vibratoDepth ?? state.vibratoDepth
          );
        } else {
          audioManager.stopOscillator();
        }
      } else if (state.oscillatorEnabled && preset.oscillatorType !== undefined) {
        // Update oscillator type if already enabled
        audioManager.stopOscillator();
        audioManager.startOscillator(preset.oscillatorType, preset.frequency ?? state.frequency);
        audioManager.setOscillatorVolume(state.oscillatorVolume / 100);
      }
      
      // Handle noise
      if (preset.noiseEnabled !== undefined) {
        if (preset.noiseEnabled) {
          audioManager.startNoise(preset.noiseType ?? state.noiseType);
          audioManager.setNoiseVolume((preset.noiseVolume ?? state.noiseVolume) / 100);
          audioManager.setFilterProperties(
            preset.filterFrequency ?? state.filterFrequency,
            preset.filterType ?? state.filterType,
            preset.filterQ ?? state.filterQ
          );
        } else {
          audioManager.stopNoise();
        }
      } else if (state.noiseEnabled && preset.noiseType !== undefined) {
        // Update noise type if already enabled
        audioManager.stopNoise();
        audioManager.startNoise(preset.noiseType);
        audioManager.setNoiseVolume(state.noiseVolume / 100);
        audioManager.setFilterProperties(
          preset.filterFrequency ?? state.filterFrequency,
          preset.filterType ?? state.filterType,
          preset.filterQ ?? state.filterQ
        );
      }
      
      // Update frequency if oscillator is enabled
      if (state.oscillatorEnabled && preset.frequency !== undefined) {
        audioManager.updateFrequency(preset.frequency);
      }
      
      // Update filter if noise is enabled
      if (state.noiseEnabled && (
        preset.filterType !== undefined ||
        preset.filterFrequency !== undefined ||
        preset.filterQ !== undefined
      )) {
        audioManager.setFilterProperties(
          preset.filterFrequency ?? state.filterFrequency,
          preset.filterType ?? state.filterType,
          preset.filterQ ?? state.filterQ
        );
      }
      
      // Update vibrato parameters if oscillator is enabled and any vibrato setting changed
      if (state.oscillatorEnabled && (
        preset.vibratoEnabled !== undefined ||
        preset.vibratoRate !== undefined ||
        preset.vibratoDepth !== undefined
      )) {
        const vibratoEnabled = preset.vibratoEnabled ?? state.vibratoEnabled;
        audioManager.setVibrato(
          vibratoEnabled,
          preset.vibratoRate ?? state.vibratoRate,
          preset.vibratoDepth ?? state.vibratoDepth
        );
      }
      
      // Update modulation
      if (preset.isModulationEnabled !== undefined) {
        audioManager.setModulation(
          preset.isModulationEnabled,
          preset.modulationRate ?? state.modulationRate,
          preset.modulationDepth ?? state.modulationDepth
        );
      }
    }
  },
  
  // Clinical Tests
  setMmlVolume: (volume) => {
    set({ mmlVolume: volume });
  },
  
  setRiResult: (result) => {
    set({ riResult: result });
  }
}));
