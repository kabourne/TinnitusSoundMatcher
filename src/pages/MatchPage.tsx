import { useAudioStore } from '../store/useAudioStore';
import { Play, Square, Volume2, Activity, Waves, Zap, ArrowRight } from 'lucide-react';
import { cn } from '../lib/utils';
import { useNavigate } from 'react-router-dom';

function MatchPage() {
  const navigate = useNavigate();
  const { 
    togglePlay, isPlaying, 
    volume, setVolume, frequency, setFrequency,
    sourceType, setSourceType,
    oscillatorType, setOscillatorType,
    noiseType, setNoiseType,
    isModulationEnabled, setModulationEnabled,
    modulationRate, setModulationRate,
    modulationDepth, setModulationDepth
  } = useAudioStore();

  return (
    <div className="min-h-screen bg-background text-foreground p-8 flex flex-col items-center">
      <header className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-primary mb-2">耳鸣声音匹配</h1>
        <p className="text-sm text-muted-foreground">步骤 3/5: 调节参数以匹配您听到的声音</p>
      </header>

      <div className="w-full max-w-2xl space-y-8 bg-card p-8 rounded-xl border border-border shadow-lg">
        
        {/* --- Main Transport --- */}
        <div className="flex justify-center pb-6 border-b border-border">
          <button
            onClick={togglePlay}
            className={cn(
              "flex items-center gap-3 px-12 py-4 rounded-full font-bold text-xl transition-all transform active:scale-95 shadow-lg",
              isPlaying 
                ? "bg-destructive text-destructive-foreground hover:bg-destructive/90 ring-4 ring-destructive/20" 
                : "bg-primary text-primary-foreground hover:bg-primary/90 ring-4 ring-primary/20"
            )}
          >
            {isPlaying ? <Square className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current" />}
            {isPlaying ? "停止播放" : "开始播放"}
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          
          {/* --- Left Column: Source Control --- */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Waves className="w-5 h-5" /> 基础声源
            </h3>
            
            {/* Source Select */}
            <div className="flex gap-2 bg-secondary/50 p-1 rounded-lg">
              {(['oscillator', 'noise'] as const).map(type => (
                <button
                  key={type}
                  onClick={() => setSourceType(type)}
                  className={cn(
                    "flex-1 py-2 rounded-md text-sm font-medium transition-all capitalize",
                    sourceType === type 
                      ? "bg-background text-foreground shadow-sm ring-1 ring-border" 
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {type === 'oscillator' ? '纯音' : '噪声'}
                </button>
              ))}
            </div>

            {/* Sub-Type Select */}
            {sourceType === 'oscillator' ? (
              <div className="grid grid-cols-2 gap-2">
                {['sine', 'square', 'sawtooth', 'triangle'].map((t) => (
                  <button
                    key={t}
                    onClick={() => setOscillatorType(t as any)}
                    className={cn(
                      "py-2 px-3 rounded-md text-xs font-medium border transition-colors capitalize",
                      oscillatorType === t
                        ? "bg-primary/10 border-primary text-primary"
                        : "bg-transparent border-border hover:border-primary/50"
                    )}
                  >
                    {t}
                  </button>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {['white', 'pink', 'brown'].map((t) => (
                  <button
                    key={t}
                    onClick={() => setNoiseType(t as any)}
                    className={cn(
                      "py-2 px-3 rounded-md text-xs font-medium border transition-colors capitalize",
                      noiseType === t
                        ? "bg-primary/10 border-primary text-primary"
                        : "bg-transparent border-border hover:border-primary/50"
                    )}
                  >
                    {t}
                  </button>
                ))}
              </div>
            )}

            {/* Frequency (Osc Only) */}
            {sourceType === 'oscillator' && (
              <div className="space-y-3 pt-2">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-medium text-muted-foreground uppercase">频率</label>
                  <span className="font-mono text-sm font-bold text-primary bg-primary/10 px-2 py-1 rounded">{Math.round(frequency)} Hz</span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="12000"
                  step="10"
                  value={frequency}
                  onChange={(e) => setFrequency(Number(e.target.value))}
                  className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
                />
              </div>
            )}
            
            {/* Volume */}
            <div className="space-y-3 pt-2">
              <div className="flex justify-between items-center">
                <label className="text-xs font-medium text-muted-foreground uppercase">音量 (SL)</label>
                <span className="font-mono text-sm font-bold text-primary bg-primary/10 px-2 py-1 rounded">{volume}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
              />
              <p className="text-xs text-muted-foreground">基于校准值的相对响度</p>
            </div>
          </div>

          {/* --- Right Column: Modulation Control --- */}
          <div className="space-y-6 p-6 bg-secondary/20 rounded-lg border border-border/50">
             <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Zap className="w-5 h-5" /> 复杂音特性
                </h3>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    className="sr-only peer"
                    checked={isModulationEnabled}
                    onChange={(e) => setModulationEnabled(e.target.checked)}
                  />
                  <div className="w-11 h-6 bg-muted peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/30 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
            </div>

            <div className={cn("space-y-6 transition-opacity", isModulationEnabled ? "opacity-100" : "opacity-40 pointer-events-none")}>
              
              {/* Modulation Rate */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-medium text-muted-foreground uppercase">调制速率 (Rate)</label>
                  <span className="font-mono text-sm font-bold text-primary bg-primary/10 px-2 py-1 rounded">{modulationRate} Hz</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="20"
                  step="0.5"
                  value={modulationRate}
                  onChange={(e) => setModulationRate(Number(e.target.value))}
                  className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-accent"
                />
              </div>

              {/* Modulation Depth */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-medium text-muted-foreground uppercase">调制深度 (Depth)</label>
                  <span className="font-mono text-sm font-bold text-primary bg-primary/10 px-2 py-1 rounded">{Math.round(modulationDepth * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={modulationDepth}
                  onChange={(e) => setModulationDepth(Number(e.target.value))}
                  className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-accent"
                />
              </div>

            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="pt-6 border-t border-border flex justify-end">
            <button 
                onClick={() => navigate('/wizard/report')} 
                className="px-8 py-3 bg-primary text-primary-foreground rounded-lg font-bold hover:opacity-90 transition-all flex items-center gap-2"
            >
                完成匹配，生成报告 <ArrowRight className="w-5 h-5" />
            </button>
        </div>

      </div>
    </div>
  );
}

export default MatchPage;
