import { useState, useEffect } from 'react';
import { useAudioStore } from '../store/useAudioStore';
import { useNavigate } from 'react-router-dom';
import { Volume2, Play, Square, ArrowRight, AlertCircle, CheckCircle } from 'lucide-react';
import { cn } from '../lib/utils';

export default function MMLPage() {
  const navigate = useNavigate();
  const {
    togglePlay,
    stop,
    isPlaying,
    volume,
    setVolume,
    frequency,
    oscillatorEnabled,
    noiseEnabled,
    oscillatorType,
    noiseType,
    filterFrequency,
    filterType,
    filterQ,
    vibratoEnabled,
    vibratoRate,
    vibratoDepth,
    isModulationEnabled,
    modulationRate,
    modulationDepth,
    pan,
    calibrationThresholdDb,
    mmlVolume,
    setMmlVolume
  } = useAudioStore();

  const [localVolume, setLocalVolume] = useState(volume);
  const [isConfirmed, setIsConfirmed] = useState(false);

  // Initialize with matched sound settings
  useEffect(() => {
    // Set initial volume to matched volume
    setLocalVolume(volume);
    
    // Auto-start playback when component mounts
    if (!isPlaying) {
      // Small delay to ensure audio context is ready
      const timer = setTimeout(() => {
        togglePlay();
      }, 100);
      return () => {
        clearTimeout(timer);
        stop();
      };
    }
    
    return () => {
      // Cleanup on unmount
      stop();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleVolumeChange = (val: number) => {
    setLocalVolume(val);
    setVolume(val);
  };

  const handleConfirm = () => {
    setMmlVolume(localVolume);
    setIsConfirmed(true);
    stop();
  };

  const handleNext = () => {
    navigate('/wizard/ri');
  };

  // Calculate estimated dB SL for MML
  const threshold = calibrationThresholdDb ?? -60;
  const estimatedSL = Math.round((localVolume / 100) * 60);
  const estimatedAbsoluteDb = Math.round(threshold + estimatedSL);

  return (
    <div className="min-h-screen bg-background text-foreground p-6 flex flex-col items-center justify-center">
      <div className="max-w-2xl w-full space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold text-primary flex items-center justify-center gap-2">
            <Volume2 className="w-6 h-6" /> 最小掩蔽级 (MML)
          </h2>
          <p className="text-muted-foreground">步骤 4/6: 确定能完全掩蔽耳鸣的最小音量</p>
        </div>

        {/* Instructions */}
        <div className="bg-card border border-border rounded-xl p-8 shadow-sm space-y-6">
          <div className="bg-secondary/50 p-4 rounded-lg flex gap-3 items-start text-sm text-muted-foreground">
            <AlertCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-foreground mb-2">测试说明：</p>
              <p>
                现在将播放与您耳鸣匹配的声音。请缓慢增加音量，直到外部声音完全盖住您的耳鸣（您听不到耳鸣声）。
                <br/><br/>
                这个音量就是您的"最小掩蔽级"（MML）。如果无法完全掩蔽，请记录最接近的音量。
              </p>
            </div>
          </div>

          {/* Current Settings Display */}
          <div className="bg-secondary/20 p-4 rounded-lg border border-border/50">
            <p className="text-xs font-semibold text-muted-foreground uppercase mb-2">当前匹配设置</p>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">频率/中心频率:</span>
                <span className="font-mono font-bold">{Math.round(oscillatorEnabled ? frequency : filterFrequency)} Hz</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">类型:</span>
                <span className="font-mono font-bold capitalize">{oscillatorEnabled ? oscillatorType : noiseType}</span>
              </div>
            </div>
          </div>

          {/* Volume Control */}
          <div className="space-y-4">
            {!isConfirmed ? (
              <>
                <div className="flex justify-center">
                  <button
                    onClick={togglePlay}
                    className={cn(
                      "flex items-center gap-3 px-8 py-3 rounded-full font-bold transition-all transform active:scale-95 shadow-lg",
                      isPlaying 
                        ? "bg-destructive text-destructive-foreground hover:bg-destructive/90 ring-4 ring-destructive/20" 
                        : "bg-primary text-primary-foreground hover:bg-primary/90 ring-4 ring-primary/20"
                    )}
                  >
                    {isPlaying ? <Square className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current" />}
                    {isPlaying ? "停止播放" : "开始播放"}
                  </button>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <label className="text-sm font-medium text-foreground uppercase">掩蔽音量</label>
                    <div className="flex flex-col items-end gap-1">
                      <span className="font-mono text-lg font-bold text-primary bg-primary/10 px-3 py-1 rounded">{localVolume}%</span>
                      <span className="text-xs text-muted-foreground">~{estimatedSL} dB SL</span>
                      <span className="text-xs text-muted-foreground">({estimatedAbsoluteDb} dB)</span>
                    </div>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="1"
                    value={localVolume}
                    onChange={(e) => handleVolumeChange(Number(e.target.value))}
                    className="w-full h-3 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>听不见</span>
                    <span>很响</span>
                  </div>
                </div>

                <button
                  onClick={handleConfirm}
                  className="w-full py-4 bg-primary text-primary-foreground rounded-lg font-bold hover:opacity-90 transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2"
                >
                  <CheckCircle className="w-5 h-5" />
                  确认：这是最小掩蔽级
                </button>
              </>
            ) : (
              <div className="space-y-6 animate-in fade-in duration-500">
                <div className="bg-primary/10 border border-primary/20 rounded-lg p-6 text-center">
                  <CheckCircle className="w-12 h-12 text-primary mx-auto mb-3" />
                  <h3 className="text-lg font-bold mb-2">MML 已记录</h3>
                  <div className="space-y-1 text-sm">
                    <p className="text-muted-foreground">最小掩蔽级:</p>
                    <p className="font-mono text-2xl font-bold text-primary">{mmlVolume}%</p>
                    <p className="text-xs text-muted-foreground">(~{estimatedSL} dB SL, {estimatedAbsoluteDb} dB)</p>
                  </div>
                </div>

                <button
                  onClick={handleNext}
                  className="w-full py-4 bg-primary text-primary-foreground rounded-lg font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2"
                >
                  下一步：残余抑制测试 <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

