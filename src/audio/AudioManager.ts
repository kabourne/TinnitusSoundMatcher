import * as Tone from 'tone';

export type OscillatorType = 'sine' | 'square' | 'sawtooth' | 'triangle';
export type NoiseType = 'white' | 'pink' | 'brown';
export type FilterType = 'lowpass' | 'highpass' | 'bandpass';

class AudioManager {
  private static instance: AudioManager;
  
  // Graph: Sources -> Individual Gains -> Mixer -> Modulation -> Effects -> Panner -> Master -> Limiter -> Destination
  
  private masterGain: Tone.Gain;
  private limiter: Tone.Limiter;
  private panner: Tone.Panner;
  
  // Effects Chain (after modulation, before panner)
  private distortion: Tone.Distortion;
  private reverb: Tone.Reverb;
  
  // Modulation components (AM - Amplitude Modulation)
  private modulationGain: Tone.Gain;
  private modulationLFO: Tone.LFO;
  
  // Mixer: Individual gain nodes for each source
  private oscillatorGain: Tone.Gain;
  private noiseGain: Tone.Gain;
  private mixer: Tone.Gain;
  
  // Sources
  private oscillator: Tone.Oscillator | null = null;
  private noise: Tone.Noise | null = null;
  private noiseFilter: Tone.Filter | null = null;
  
  // Vibrato (FM - Frequency Modulation)
  private vibratoLFO: Tone.LFO | null = null;
  
  // Filter state
  private filterType: FilterType = 'bandpass';
  private filterFrequency: number = 1000;
  private filterQ: number = 1;

  private constructor() {
    // Safety: Limiter prevents clipping and sudden loud transients
    this.limiter = new Tone.Limiter(-1).toDestination();
    
    this.masterGain = new Tone.Gain(0.5);
    this.masterGain.connect(this.limiter);
    
    // Pan defaults to center (0)
    this.panner = new Tone.Panner(0);
    
    // Effects Chain: Distortion -> Reverb -> Panner
    this.distortion = new Tone.Distortion(0);
    this.reverb = new Tone.Reverb(1.5);
    
    // Initialize reverb (async, but we'll handle it)
    this.reverb.generate().catch(console.error);
    
    this.distortion.connect(this.reverb);
    this.reverb.connect(this.panner);
    this.panner.connect(this.masterGain);

    // Create Modulation Chain (AM)
    this.modulationGain = new Tone.Gain(1); 
    this.modulationGain.connect(this.distortion);

    // LFO setup for amplitude modulation
    this.modulationLFO = new Tone.LFO(5, 0, 1); 
    this.modulationLFO.connect(this.modulationGain.gain);
    this.modulationLFO.start();
    
    // Mixer: Individual gains for each source
    this.oscillatorGain = new Tone.Gain(0);
    this.noiseGain = new Tone.Gain(0);
    this.mixer = new Tone.Gain(1);
    
    this.oscillatorGain.connect(this.mixer);
    this.noiseGain.connect(this.mixer);
    this.mixer.connect(this.modulationGain);
  }

  /**
   * Gets the singleton instance of AudioManager.
   * @returns The AudioManager instance
   */
  public static getInstance(): AudioManager {
    if (!AudioManager.instance) {
      AudioManager.instance = new AudioManager();
    }
    return AudioManager.instance;
  }

  /**
   * Initializes the audio context. Must be called after user interaction.
   * @returns Promise that resolves when audio is ready
   */
  public async initialize() {
    await Tone.start();
    console.log('Audio Context Started');
  }

  // --- Oscillator Control ---
  
  /**
   * Starts the oscillator with specified type and frequency.
   * @param type - Waveform type (sine, square, sawtooth, triangle)
   * @param frequency - Frequency in Hz (default: 440)
   */
  public startOscillator(type: OscillatorType = 'sine', frequency: number = 440) {
    // Don't stop noise if it's enabled - allow mixing
    if (this.oscillator) {
      this.oscillator.stop();
      this.oscillator.dispose();
    }
    
    this.oscillator = new Tone.Oscillator(frequency, type);
    this.oscillator.connect(this.oscillatorGain);
    this.oscillator.start();
  }
  
  /**
   * Stops and disposes the oscillator.
   */
  public stopOscillator() {
    if (this.oscillator) {
      this.oscillator.stop();
      this.oscillator.dispose();
      this.oscillator = null;
    }
  }

  /**
   * Updates the oscillator frequency with smooth ramping.
   * @param frequency - New frequency in Hz
   */
  public updateFrequency(frequency: number) {
    if (this.oscillator) {
      this.oscillator.frequency.rampTo(frequency, 0.1);
    }
  }

  /**
   * Sets the oscillator waveform type.
   * @param type - Waveform type (sine, square, sawtooth, triangle)
   */
  public setOscillatorType(type: OscillatorType) {
    if (this.oscillator) {
      this.oscillator.type = type;
    }
  }
  
  /**
   * Sets the oscillator volume (0-1).
   * @param volume - Volume level from 0 to 1
   */
  public setOscillatorVolume(volume: number) {
    // volume is 0-1
    // Use immediate value setting for better responsiveness
    this.oscillatorGain.gain.value = volume;
  }
  
  /**
   * Enables or disables the oscillator with smooth volume transition.
   * @param enabled - Whether to enable the oscillator
   */
  public setOscillatorEnabled(enabled: boolean) {
    if (enabled && !this.oscillator) {
      // Will need to be started with startOscillator
      return;
    }
    // If enabling, restore to a default volume if currently 0
    const currentGain = this.oscillatorGain.gain.value;
    const targetGain = enabled ? (currentGain > 0 ? currentGain : 0.5) : 0;
    this.oscillatorGain.gain.rampTo(targetGain, 0.1);
  }

  // --- Noise Control ---

  /**
   * Starts the noise generator with specified type.
   * @param type - Noise type (white, pink, brown)
   */
  public startNoise(type: NoiseType = 'white') {
    // Don't stop oscillator if it's enabled - allow mixing
    if (this.noise) {
      this.noise.stop();
      this.noise.dispose();
    }
    if (this.noiseFilter) {
      this.noiseFilter.dispose();
    }

    this.noise = new Tone.Noise(type);
    this.noiseFilter = new Tone.Filter(this.filterFrequency, this.filterType); 
    this.noiseFilter.Q.value = this.filterQ; 

    this.noise.connect(this.noiseFilter);
    this.noiseFilter.connect(this.noiseGain);
    
    this.noise.start();
  }
  
  /**
   * Stops and disposes the noise generator and its filter.
   */
  public stopNoise() {
    if (this.noise) {
      this.noise.stop();
      this.noise.dispose();
      this.noise = null;
    }
    if (this.noiseFilter) {
      this.noiseFilter.dispose();
      this.noiseFilter = null;
    }
  }

  /**
   * Sets the noise volume (0-1).
   * @param volume - Volume level from 0 to 1
   */
  public setNoiseVolume(volume: number) {
    // volume is 0-1
    // Use immediate value setting for better responsiveness
    this.noiseGain.gain.value = volume;
  }
  
  /**
   * Enables or disables the noise generator with smooth volume transition.
   * @param enabled - Whether to enable the noise generator
   */
  public setNoiseEnabled(enabled: boolean) {
    if (enabled && !this.noise) {
      // Will need to be started with startNoise
      return;
    }
    // If enabling, restore to a default volume if currently 0
    const currentGain = this.noiseGain.gain.value;
    const targetGain = enabled ? (currentGain > 0 ? currentGain : 0.5) : 0;
    this.noiseGain.gain.rampTo(targetGain, 0.1);
  }
  
  // --- Advanced Filter Control ---
  
  /**
   * Sets filter properties for noise filtering.
   * @param freq - Filter frequency in Hz
   * @param type - Filter type (lowpass, highpass, bandpass)
   * @param Q - Q factor (resonance/bandwidth)
   */
  public setFilterProperties(freq: number, type: FilterType, Q: number) {
    this.filterFrequency = freq;
    this.filterType = type;
    this.filterQ = Q;
    
    if (this.noiseFilter) {
      this.noiseFilter.frequency.rampTo(freq, 0.1);
      this.noiseFilter.type = type;
      this.noiseFilter.Q.rampTo(Q, 0.1);
    }
  }

  // --- Modulation (Complex Sounds) ---
  // AM - Amplitude Modulation

  /**
   * Sets amplitude modulation (AM) parameters.
   * @param enabled - Whether to enable modulation
   * @param rate - Modulation rate in Hz (default: 5)
   * @param depth - Modulation depth 0-1 (default: 0.5)
   */
  public setModulation(enabled: boolean, rate: number = 5, depth: number = 0.5) {
    if (enabled) {
      this.modulationLFO.frequency.rampTo(rate, 0.1);
      const minGain = 1 - depth;
      this.modulationLFO.min = minGain;
      this.modulationLFO.max = 1;
      
      if (this.modulationLFO.state !== 'started') {
        this.modulationLFO.start();
      }
    } else {
      this.modulationLFO.stop();
      this.modulationGain.gain.rampTo(1, 0.1);
    }
  }
  
  // --- Vibrato (Frequency Modulation) ---
  
  /**
   * Sets vibrato (frequency modulation) for oscillator.
   * @param enabled - Whether to enable vibrato
   * @param rate - Vibrato rate in Hz (default: 5)
   * @param depth - Vibrato depth in Hz (default: 10)
   */
  public setVibrato(enabled: boolean, rate: number = 5, depth: number = 10) {
    // depth is in Hz (frequency offset)
    if (enabled && this.oscillator) {
      if (!this.vibratoLFO) {
        this.vibratoLFO = new Tone.LFO(rate, -depth, depth);
        this.vibratoLFO.connect(this.oscillator.frequency);
        this.vibratoLFO.start();
      } else {
        this.vibratoLFO.frequency.rampTo(rate, 0.1);
        this.vibratoLFO.min = -depth;
        this.vibratoLFO.max = depth;
        if (this.vibratoLFO.state !== 'started') {
          this.vibratoLFO.start();
        }
      }
    } else {
      if (this.vibratoLFO) {
        this.vibratoLFO.stop();
        this.vibratoLFO.dispose();
        this.vibratoLFO = null;
      }
    }
  }

  // --- Spatial / Pan ---

  /**
   * Sets stereo panning (-1 = left, 0 = center, 1 = right).
   * @param pan - Pan value from -1 to 1
   */
  public setPan(pan: number) {
    this.panner.pan.rampTo(pan, 0.1);
  }
  
  // --- Effects ---
  
  /**
   * Sets distortion amount.
   * @param amount - Distortion amount from 0 to 1
   */
  public setDistortion(amount: number) {
    // amount is 0-1
    this.distortion.distortion = amount;
  }
  
  /**
   * Sets reverb mix (wet/dry ratio).
   * @param mix - Reverb mix from 0 to 1
   */
  public setReverb(mix: number) {
    // mix is 0-1 (wet/dry)
    this.reverb.wet.value = mix;
  }

  // --- Common ---

  /**
   * Sets the master volume in Decibels directly.
   * Useful for precise calibration.
   */
  public setMasterVolumeDb(db: number) {
    // Safety clamp
    const safeDb = Math.max(-100, Math.min(0, db));
    this.masterGain.gain.rampTo(this.dbToGain(safeDb), 0.05);
  }

  private stopSources() {
    this.stopOscillator();
    this.stopNoise();
    
    // Stop vibrato
    if (this.vibratoLFO) {
      this.vibratoLFO.stop();
      this.vibratoLFO.dispose();
      this.vibratoLFO = null;
    }
  }

  /**
   * Stops all audio sources (oscillator and noise).
   */
  public stopAll() {
    this.stopSources();
  }
  
  /**
   * Disposes all audio nodes and resources.
   * Call this when completely done with audio to free memory.
   */
  public dispose() {
    this.stopSources();
    
    // Dispose sources
    this.oscillator?.dispose();
    this.noise?.dispose();
    this.noiseFilter?.dispose();
    this.vibratoLFO?.dispose();
    
    // Dispose effects and modulation
    this.modulationLFO.dispose();
    this.modulationGain.dispose();
    this.distortion.dispose();
    this.reverb.dispose();
    
    // Dispose mixer and gains
    this.mixer.dispose();
    this.oscillatorGain.dispose();
    this.noiseGain.dispose();
    
    // Dispose spatial and master
    this.panner.dispose();
    this.masterGain.dispose();
    this.limiter.dispose();
  }
  
  /**
   * Gets the current active source type.
   * @returns Current source type or null if none active
   */
  public getSourceType(): 'oscillator' | 'noise' | 'both' | null {
    const hasOsc = !!this.oscillator;
    const hasNoise = !!this.noise;
    if (hasOsc && hasNoise) return 'both';
    if (hasOsc) return 'oscillator';
    if (hasNoise) return 'noise';
    return null;
  }

  private dbToGain(db: number): number {
    return Math.pow(10, db / 20);
  }
}

export const audioManager = AudioManager.getInstance();
