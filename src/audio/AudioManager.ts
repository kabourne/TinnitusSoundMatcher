import * as Tone from 'tone';

export type OscillatorType = 'sine' | 'square' | 'sawtooth' | 'triangle';
export type NoiseType = 'white' | 'pink' | 'brown';

class AudioManager {
  private static instance: AudioManager;
  
  // Graph: Source -> modulationGain -> panner -> masterGain -> Destination
  
  private masterGain: Tone.Gain;
  private panner: Tone.Panner;
  
  // Modulation components
  private modulationGain: Tone.Gain;
  private modulationLFO: Tone.LFO;
  
  // Sources
  private oscillator: Tone.Oscillator | null = null;
  private noise: Tone.Noise | null = null;
  private noiseFilter: Tone.Filter | null = null;

  private constructor() {
    this.masterGain = new Tone.Gain(0.5).toDestination();
    
    // Pan defaults to center (0)
    this.panner = new Tone.Panner(0);
    this.panner.connect(this.masterGain);

    // Create Modulation Chain
    this.modulationGain = new Tone.Gain(1); 
    this.modulationGain.connect(this.panner);

    // LFO setup
    this.modulationLFO = new Tone.LFO(5, 0, 1); 
    this.modulationLFO.connect(this.modulationGain.gain);
    this.modulationLFO.start();
  }

  public static getInstance(): AudioManager {
    if (!AudioManager.instance) {
      AudioManager.instance = new AudioManager();
    }
    return AudioManager.instance;
  }

  public async initialize() {
    await Tone.start();
    console.log('Audio Context Started');
  }

  // --- Oscillator Control ---
  
  public startOscillator(type: OscillatorType = 'sine', frequency: number = 440) {
    this.stopSources(); 
    
    this.oscillator = new Tone.Oscillator(frequency, type);
    this.oscillator.connect(this.modulationGain);
    this.oscillator.start();
  }

  public updateFrequency(frequency: number) {
    if (this.oscillator) {
      this.oscillator.frequency.rampTo(frequency, 0.1);
    }
  }

  public setOscillatorType(type: OscillatorType) {
    if (this.oscillator) {
      this.oscillator.type = type;
    }
  }

  // --- Noise Control ---

  public startNoise(type: NoiseType = 'white') {
    this.stopSources();

    this.noise = new Tone.Noise(type);
    this.noiseFilter = new Tone.Filter(1000, "bandpass", -12); 
    this.noiseFilter.Q.value = 1; 

    this.noise.connect(this.noiseFilter);
    this.noiseFilter.connect(this.modulationGain);
    
    this.noise.start();
  }

  // --- Modulation (Complex Sounds) ---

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

  // --- Spatial / Pan ---

  public setPan(pan: number) {
    this.panner.pan.rampTo(pan, 0.1);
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
    if (this.oscillator) {
      this.oscillator.stop();
      this.oscillator.dispose();
      this.oscillator = null;
    }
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

  public stopAll() {
    this.stopSources();
  }
  
  public getSourceType(): 'oscillator' | 'noise' | null {
    if (this.oscillator) return 'oscillator';
    if (this.noise) return 'noise';
    return null;
  }

  private dbToGain(db: number): number {
    return Math.pow(10, db / 20);
  }
}

export const audioManager = AudioManager.getInstance();
