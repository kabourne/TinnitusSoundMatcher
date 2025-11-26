import { useState, useEffect } from 'react';
import { useAudioStore } from '../store/useAudioStore';
import { useNavigate } from 'react-router-dom';
import { Sliders, AlertCircle } from 'lucide-react';

export default function Calibration() {
  const { 
    togglePlay, stop, setAbsoluteVolumeDb, 
    setFrequency, setSourceType, setOscillatorType,
    setCalibrationThreshold, setModulationEnabled 
  } = useAudioStore();
  
  const navigate = useNavigate();
  
  // Calibration Range: -90 dB to -10 dB
  // Default start at -80 dB (very quiet)
  const [localDb, setLocalDb] = useState(-80);
  const [isTestRunning, setIsTestRunning] = useState(false);

  useEffect(() => {
    // Cleanup on unmount
    return () => {
      stop();
    };
  }, [stop]);

  const startCalibration = () => {
    // Reset audio engine to Reference Tone: 1000Hz Sine Wave, No Modulation
    stop();
    setSourceType('oscillator');
    setOscillatorType('sine');
    setFrequency(1000);
    setModulationEnabled(false);
    
    // Start very quiet
    setAbsoluteVolumeDb(localDb);
    togglePlay();
    setIsTestRunning(true);
  };

  const handleSliderChange = (val: number) => {
    setLocalDb(val);
    if (isTestRunning) {
      setAbsoluteVolumeDb(val);
    }
  };

  const handleConfirm = () => {
    stop();
    setCalibrationThreshold(localDb);
    navigate('/wizard/match'); // Next Step (will create placeholder)
  };

  return (
    <div className="min-h-screen bg-background p-6 flex flex-col items-center justify-center">
      <div className="max-w-lg w-full space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold text-primary flex items-center justify-center gap-2">
            <Sliders className="w-6 h-6" /> 听阈校准
          </h2>
          <p className="text-muted-foreground">步骤 2/6</p>
        </div>

        {/* Instructions */}
        <div className="bg-card border border-border rounded-xl p-8 shadow-sm space-y-8">
           <div className="bg-secondary/50 p-4 rounded-lg flex gap-3 items-start text-sm text-muted-foreground">
              <AlertCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
              <div>
                <p>
                  请保持系统音量在 50% 不变。接下来，您将听到一个持续的声音。
                  <br/><br/>
                  请缓慢拖动滑块，直到声音从"听不见"变为"刚刚好能听到"。
                </p>
                <p className="mt-3 font-semibold text-foreground">
                  注意：此校准将作为全局听阈基准（1kHz 参考频率），后续所有音量调整将基于此基准。
                </p>
              </div>
           </div>

           {/* Control Area */}
           <div className="space-y-6 py-4">
             
             {!isTestRunning ? (
               <button 
                onClick={startCalibration}
                className="w-full py-4 bg-primary text-primary-foreground rounded-lg font-bold hover:opacity-90 transition-all"
               >
                 播放参考音 (1kHz)
               </button>
             ) : (
               <div className="space-y-8 animate-in fade-in duration-500">
                 <div className="flex justify-center">
                   <div className="w-full max-w-xs space-y-4">
                     <div className="flex justify-between text-xs uppercase font-bold text-muted-foreground">
                       <span>听不见 (-90dB)</span>
                       <span>很响 (-10dB)</span>
                     </div>
                     <input 
                        type="range"
                        min="-90"
                        max="-10"
                        step="1"
                        value={localDb}
                        onChange={(e) => handleSliderChange(Number(e.target.value))}
                        className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
                     />
                     <div className="text-center font-mono text-xl font-bold text-primary">
                       {localDb} dB
                     </div>
                   </div>
                 </div>
                 
                 <button 
                  onClick={handleConfirm}
                  className="w-full py-4 bg-primary text-primary-foreground rounded-lg font-bold hover:opacity-90 transition-all shadow-lg shadow-primary/20"
                 >
                   确认：这是我刚能听到的音量
                 </button>
               </div>
             )}
             
           </div>
        </div>

      </div>
    </div>
  );
}

