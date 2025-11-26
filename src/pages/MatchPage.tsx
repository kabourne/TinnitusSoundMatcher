import { useAudioStore } from '../store/useAudioStore';
import { Play, Square, Volume2, Activity, Waves, Zap, ArrowRight, Radio, Filter, Sparkles, Ear, ArrowUpCircle, ArrowDownCircle, ArrowLeft, AlertTriangle } from 'lucide-react';
import { cn } from '../lib/utils';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { tinnitusPresets } from '../data/tinnitusPresets';

function MatchPage() {
  const navigate = useNavigate();
  const [soundCategory, setSoundCategory] = useState<'tone' | 'noise' | null>(null);
  const [previewPresetId, setPreviewPresetId] = useState<string | null>(null);
  const [toneSignalMode, setToneSignalMode] = useState<'steady' | 'warble' | 'pulsed'>('steady');
  const [noiseBandwidthMode, setNoiseBandwidthMode] = useState<'broadband' | 'narrowband'>('broadband');
  
  const { 
    togglePlay, isPlaying, 
    volume, setVolume, frequency, setFrequency,
    oscillatorEnabled, setOscillatorEnabled,
    noiseEnabled, setNoiseEnabled,
    setOscillatorVolume,
    setNoiseVolume,
    oscillatorType, setOscillatorType,
    noiseType, setNoiseType,
    filterType, setFilterType,
    filterFrequency, setFilterFrequency,
    filterQ, setFilterQ,
    vibratoEnabled, setVibratoEnabled,
    vibratoRate, setVibratoRate,
    vibratoDepth, setVibratoDepth,
    isModulationEnabled, setModulationEnabled,
    modulationRate, setModulationRate,
    modulationDepth, setModulationDepth,
    distortionAmount, setDistortionAmount,
    reverbMix, setReverbMix,
    pan, setPan,
    calibrationThresholdDb,
    applyPreset
  } = useAudioStore();

  // Octave jump handlers
  const handleOctaveJump = (direction: 'up' | 'down') => {
    const newFreq = direction === 'up' ? frequency * 2 : frequency / 2;
    // Clamp to human hearing range
    if (newFreq >= 20 && newFreq <= 12000) {
      setFrequency(newFreq);
    }
  };

  // Lateralization (ear selection) handler
  const handleEarChange = (side: 'left' | 'both' | 'right') => {
    const panVal = side === 'left' ? -1 : side === 'right' ? 1 : 0;
    setPan(panVal);
  };

  // Handle category selection
  const handleCategorySelect = (category: 'tone' | 'noise') => {
    // 如果正在试听，切换大类前先停止
    if (isPlaying) {
      togglePlay();
    }
    setPreviewPresetId(null);

    setSoundCategory(category);
    if (category === 'tone') {
      setOscillatorEnabled(true);
      setNoiseEnabled(false);
      setOscillatorVolume(100); // Ensure source is audible since slider is hidden
    } else {
      setNoiseEnabled(true);
      setOscillatorEnabled(false);
      setNoiseVolume(100); // Ensure source is audible since slider is hidden
    }
  };

  // Handle back to selection
  const handleBackToSelection = () => {
    setSoundCategory(null);
    setPreviewPresetId(null);
    if (isPlaying) {
      togglePlay(); // Stop audio if playing
    }
  };

  // Handle preset preview toggle
  const handlePreviewToggle = (e: React.MouseEvent, preset: typeof tinnitusPresets[0]) => {
    e.stopPropagation();
    
    if (isPlaying && previewPresetId === preset.id) {
        // 再次点击当前正在播放的试听按钮 -> 停止
        togglePlay();
        setPreviewPresetId(null);
    } else {
        // 点击新预设或在停止状态下点击 -> 应用并播放
        applyPreset(preset);
        setPreviewPresetId(preset.id);
        if (!isPlaying) {
            togglePlay();
        }
    }
  };

  // Enhanced preset handler that sets category
  const handlePresetApply = (preset: typeof tinnitusPresets[0]) => {
    applyPreset(preset);
    // Determine category from preset
    if (preset.oscillatorEnabled) {
      setSoundCategory('tone');
      setOscillatorEnabled(true);
      setNoiseEnabled(false);
      // Update signal mode based on preset
      if (preset.vibratoEnabled) {
        setToneSignalMode('warble');
      } else if (preset.isModulationEnabled) {
        setToneSignalMode('pulsed');
      } else {
        setToneSignalMode('steady');
      }
    } else if (preset.noiseEnabled) {
      setSoundCategory('noise');
      setNoiseEnabled(true);
      setOscillatorEnabled(false);
      // Update bandwidth mode based on preset
      if (preset.filterType === 'bandpass' && preset.filterQ && preset.filterQ >= 10) {
        setNoiseBandwidthMode('narrowband');
      } else {
        setNoiseBandwidthMode('broadband');
      }
    }
  };

  // Handle tone signal mode change
  const handleSignalModeChange = (mode: 'steady' | 'warble' | 'pulsed') => {
    setToneSignalMode(mode);
    if (mode === 'steady') {
      setVibratoEnabled(false);
      setModulationEnabled(false);
    } else if (mode === 'warble') {
      setVibratoEnabled(true);
      setVibratoRate(5);
      setVibratoDepth(10);
      setModulationEnabled(false);
    } else if (mode === 'pulsed') {
      setVibratoEnabled(false);
      setModulationEnabled(true);
      setModulationRate(2.5);
      setModulationDepth(1.0);
    }
  };

  // Handle noise bandwidth mode change
  const handleBandwidthModeChange = (mode: 'broadband' | 'narrowband') => {
    setNoiseBandwidthMode(mode);
    if (mode === 'broadband') {
      // Use lowpass filter with low Q for broadband
      setFilterType('lowpass');
      setFilterQ(0.5);
    } else {
      // Use bandpass filter with high Q for narrowband
      setFilterType('bandpass');
      setFilterQ(10);
    }
  };

  // Auto-update tone signal mode based on current vibrato/modulation state
  useEffect(() => {
    if (soundCategory === 'tone' && oscillatorEnabled) {
      if (vibratoEnabled && !isModulationEnabled) {
        // Check if it matches warble mode (approximately)
        if (Math.abs(vibratoRate - 5) < 1 && Math.abs(vibratoDepth - 10) < 2) {
          setToneSignalMode('warble');
        } else {
          setToneSignalMode('steady'); // Custom settings, reset to steady
        }
      } else if (isModulationEnabled && !vibratoEnabled) {
        // Check if it matches pulsed mode (approximately)
        if (Math.abs(modulationRate - 2.5) < 0.5 && modulationDepth >= 0.9) {
          setToneSignalMode('pulsed');
        } else {
          setToneSignalMode('steady'); // Custom settings, reset to steady
        }
      } else if (!vibratoEnabled && !isModulationEnabled) {
        setToneSignalMode('steady');
      }
    }
  }, [soundCategory, oscillatorEnabled, vibratoEnabled, vibratoRate, vibratoDepth, isModulationEnabled, modulationRate, modulationDepth]);

  // Auto-update noise bandwidth mode based on filter settings
  useEffect(() => {
    if (soundCategory === 'noise' && noiseEnabled) {
      if (filterType === 'bandpass' && filterQ >= 8) {
        setNoiseBandwidthMode('narrowband');
      } else {
        setNoiseBandwidthMode('broadband');
      }
    }
  }, [soundCategory, noiseEnabled, filterType, filterQ]);

  // Selection Screen (when no category is selected)
  if (!soundCategory) {
    return (
      <div className="min-h-screen bg-background text-foreground p-8 flex flex-col items-center">
        <header className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-primary mb-2">耳鸣声音匹配</h1>
          <p className="text-sm text-muted-foreground">步骤 3/6: 调节参数以匹配您听到的声音</p>
        </header>

        {/* Main Category Selection */}
        <div className="w-full max-w-4xl mb-8">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold mb-2">您的声音听起来更像哪种？</h2>
            <p className="text-sm text-muted-foreground">选择最接近您耳鸣声音的类型</p>
          </div>
          
          <div className="flex flex-col md:flex-row gap-6 justify-center mb-8">
            {/* Tone Selection Card */}
            <button
              onClick={() => handleCategorySelect('tone')}
              className="flex-1 p-8 bg-card border-2 border-border hover:border-primary rounded-xl text-center transition-all hover:shadow-lg transform hover:scale-105"
            >
              <div className="text-6xl mb-4">🔔</div>
              <h3 className="text-xl font-bold mb-2">单音/哨声</h3>
              <p className="text-muted-foreground text-sm">类似耳鸣、汽笛、电子音</p>
            </button>

            {/* Noise Selection Card */}
            <button
              onClick={() => handleCategorySelect('noise')}
              className="flex-1 p-8 bg-card border-2 border-border hover:border-primary rounded-xl text-center transition-all hover:shadow-lg transform hover:scale-105"
            >
              <div className="text-6xl mb-4">🌊</div>
              <h3 className="text-xl font-bold mb-2">噪声/杂音</h3>
              <p className="text-muted-foreground text-sm">类似电流、瀑布、收音机雪花</p>
            </button>
          </div>

          {/* Quick Presets as Common Examples */}
          <div className="bg-card p-6 rounded-xl border border-border shadow-lg">
            <h2 className="text-lg font-semibold mb-3 text-center">或从常见声音开始</h2>
            <p className="text-xs text-muted-foreground mb-4 text-center">点击喇叭试听，点击文字确认选择</p>
            <div className="flex flex-wrap justify-center gap-3">
              {tinnitusPresets.map((preset) => (
                <div 
                    key={preset.id}
                    className={cn(
                        "group flex items-center rounded-full border transition-all overflow-hidden",
                        previewPresetId === preset.id && isPlaying 
                            ? "bg-primary/10 border-primary text-primary shadow-md scale-105" 
                            : "bg-secondary border-border/50 hover:border-primary/50 hover:shadow-sm"
                    )}
                >
                    <button
                      onClick={() => handlePresetApply(preset)}
                      className="px-4 py-2.5 flex items-center gap-2 hover:bg-primary/5 transition-colors"
                      title="确认选择此声音"
                    >
                      <span className="text-base">{preset.emoji}</span>
                      <span className="text-sm font-medium">{preset.name}</span>
                    </button>
                    
                    <div className="w-px h-4 bg-border/50 group-hover:bg-primary/20"></div>
                    
                    <button
                        onClick={(e) => handlePreviewToggle(e, preset)}
                        className="px-3 py-2.5 hover:bg-primary/5 transition-colors flex items-center justify-center border-l border-transparent"
                        title={previewPresetId === preset.id && isPlaying ? "停止试听" : "点击试听"}
                    >
                        {previewPresetId === preset.id && isPlaying ? (
                            <Square className="w-3.5 h-3.5 fill-current" />
                        ) : (
                            <Volume2 className="w-3.5 h-3.5" />
                        )}
                    </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Main Control Panel (when category is selected)
  return (
    <div className="min-h-screen bg-background text-foreground p-8 flex flex-col items-center">
      <header className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-primary mb-2">耳鸣声音匹配</h1>
          <p className="text-sm text-muted-foreground">步骤 3/6: 调节参数以匹配您听到的声音</p>
      </header>

      {/* Back Button */}
      <div className="w-full max-w-2xl mb-4">
        <button
          onClick={handleBackToSelection}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          返回重新选择类型
        </button>
      </div>

      <div className="w-full max-w-2xl space-y-8 bg-card p-8 rounded-xl border border-border shadow-lg">
        
        {/* --- Lateralization (Side Selection) --- */}
        <div className="flex justify-center mb-2">
          <div className="bg-secondary/50 p-1 rounded-lg inline-flex items-center gap-1">
            <button
              onClick={() => handleEarChange('left')}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all",
                pan === -1 ? "bg-background shadow-sm text-primary" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Ear className="w-4 h-4" /> 左耳
            </button>
            <button
              onClick={() => handleEarChange('both')}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all",
                pan === 0 ? "bg-background shadow-sm text-primary" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <span className="font-bold">L+R</span> 双耳
            </button>
            <button
              onClick={() => handleEarChange('right')}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all",
                pan === 1 ? "bg-background shadow-sm text-primary" : "text-muted-foreground hover:text-foreground"
              )}
            >
              右耳 <Ear className="w-4 h-4 transform scale-x-[-1]" />
            </button>
          </div>
        </div>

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

        <div className={cn("grid gap-8", soundCategory === 'tone' ? "md:grid-cols-1" : "md:grid-cols-1")}>
          
          {/* --- Left Column: Tone Generator --- */}
          {soundCategory === 'tone' && (
          <div className="space-y-6 p-6 bg-secondary/20 rounded-lg border border-border/50">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Radio className="w-5 h-5" /> 纯音发生器
              </h3>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="sr-only peer"
                  checked={oscillatorEnabled}
                  onChange={(e) => setOscillatorEnabled(e.target.checked)}
                />
                <div className="w-11 h-6 bg-muted peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/30 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>

            <div className={cn("space-y-4 transition-opacity", oscillatorEnabled ? "opacity-100" : "opacity-40 pointer-events-none")}>
              {/* Waveform Select */}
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

              {/* Signal Mode Select */}
              <div className="pt-2 border-t border-border/50">
                <label className="text-xs font-medium text-muted-foreground uppercase mb-2 block">信号模式</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => handleSignalModeChange('steady')}
                    className={cn(
                      "py-2 px-2 rounded-md text-xs font-medium border transition-colors",
                      toneSignalMode === 'steady'
                        ? "bg-primary/10 border-primary text-primary"
                        : "bg-transparent border-border hover:border-primary/50"
                    )}
                  >
                    稳态
                  </button>
                  <button
                    onClick={() => handleSignalModeChange('warble')}
                    className={cn(
                      "py-2 px-2 rounded-md text-xs font-medium border transition-colors",
                      toneSignalMode === 'warble'
                        ? "bg-primary/10 border-primary text-primary"
                        : "bg-transparent border-border hover:border-primary/50"
                    )}
                  >
                    颤音
                  </button>
                  <button
                    onClick={() => handleSignalModeChange('pulsed')}
                    className={cn(
                      "py-2 px-2 rounded-md text-xs font-medium border transition-colors",
                      toneSignalMode === 'pulsed'
                        ? "bg-primary/10 border-primary text-primary"
                        : "bg-transparent border-border hover:border-primary/50"
                    )}
                  >
                    脉冲
                  </button>
                </div>
                <p className="text-[10px] text-muted-foreground mt-1">
                  {toneSignalMode === 'steady' && '纯净波形，无调制'}
                  {toneSignalMode === 'warble' && '频率调制，减少驻波效应'}
                  {toneSignalMode === 'pulsed' && '幅度调制，产生间断信号'}
                </p>
              </div>

              {/* Frequency with Octave Check */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded">步骤 2: 调整音高</span>
                </div>
                <div className="flex justify-between items-center">
                  <label className="text-xs font-medium text-muted-foreground uppercase">频率</label>
                  
                  <div className="flex items-center gap-2">
                    {/* Lower octave button */}
                    <button 
                      onClick={() => handleOctaveJump('down')}
                      title="降低八度 (检查是否听成倍频)"
                      className="p-1 text-muted-foreground hover:text-primary transition-colors hover:bg-primary/10 rounded"
                    >
                      <ArrowDownCircle className="w-4 h-4" />
                    </button>
                    
                    <span className="font-mono text-sm font-bold text-primary bg-primary/10 px-2 py-1 rounded min-w-[4rem] text-center">
                      {Math.round(frequency)} Hz
                    </span>
                    
                    {/* Higher octave button */}
                    <button 
                      onClick={() => handleOctaveJump('up')}
                      title="升高八度 (检查是否听成倍频)"
                      className="p-1 text-muted-foreground hover:text-primary transition-colors hover:bg-primary/10 rounded"
                    >
                      <ArrowUpCircle className="w-4 h-4" />
                    </button>
                  </div>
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
                <p className="text-[10px] text-muted-foreground text-right">
                  提示：如果感觉声音相似，请点击箭头检查高低八度（粗略调整）
                </p>
              </div>
              
              {/* Oscillator Volume - Hidden for simplicity */}
              {/* 
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-medium text-muted-foreground uppercase">音量</label>
                  <span className="font-mono text-sm font-bold text-primary bg-primary/10 px-2 py-1 rounded">{oscillatorVolume}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={oscillatorVolume}
                  onChange={(e) => setOscillatorVolume(Number(e.target.value))}
                  className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
                />
              </div> 
              */}
              
              {/* Vibrato */}
              <div className="pt-2 border-t border-border/50">
                <div className="flex justify-between items-center mb-3">
                  <label className="text-xs font-medium text-muted-foreground uppercase flex items-center gap-2">
                    <Sparkles className="w-4 h-4" /> 颤音 (Vibrato)
                  </label>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="sr-only peer"
                      checked={vibratoEnabled}
                      onChange={(e) => setVibratoEnabled(e.target.checked)}
                    />
                    <div className="w-9 h-5 bg-muted peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>
                
                <div className={cn("space-y-3", vibratoEnabled ? "opacity-100" : "opacity-40 pointer-events-none")}>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <label className="text-xs text-muted-foreground">速率</label>
                      <span className="font-mono text-xs text-primary">{vibratoRate.toFixed(1)} Hz</span>
                    </div>
                    <input
                      type="range"
                      min="0.5"
                      max="20"
                      step="0.5"
                      value={vibratoRate}
                      onChange={(e) => setVibratoRate(Number(e.target.value))}
                      className="w-full h-1.5 bg-secondary rounded-lg appearance-none cursor-pointer accent-accent"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <label className="text-xs text-muted-foreground">深度</label>
                      <span className="font-mono text-xs text-primary">{vibratoDepth.toFixed(0)} Hz</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="50"
                      step="1"
                      value={vibratoDepth}
                      onChange={(e) => setVibratoDepth(Number(e.target.value))}
                      className="w-full h-1.5 bg-secondary rounded-lg appearance-none cursor-pointer accent-accent"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
          )}
          
          {/* --- Right Column: Noise Generator --- */}
          {soundCategory === 'noise' && (
          <div className="space-y-6 p-6 bg-secondary/20 rounded-lg border border-border/50">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Waves className="w-5 h-5" /> 噪声发生器
              </h3>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="sr-only peer"
                  checked={noiseEnabled}
                  onChange={(e) => setNoiseEnabled(e.target.checked)}
                />
                <div className="w-11 h-6 bg-muted peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/30 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>

            <div className={cn("space-y-4 transition-opacity", noiseEnabled ? "opacity-100" : "opacity-40 pointer-events-none")}>
              {/* Noise Type Select */}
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

              {/* Bandwidth Mode Select */}
              <div className="pt-2 border-t border-border/50">
                <label className="text-xs font-medium text-muted-foreground uppercase mb-2 block">带宽控制</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleBandwidthModeChange('broadband')}
                    className={cn(
                      "py-2 px-2 rounded-md text-xs font-medium border transition-colors",
                      noiseBandwidthMode === 'broadband'
                        ? "bg-primary/10 border-primary text-primary"
                        : "bg-transparent border-border hover:border-primary/50"
                    )}
                  >
                    宽带
                  </button>
                  <button
                    onClick={() => handleBandwidthModeChange('narrowband')}
                    className={cn(
                      "py-2 px-2 rounded-md text-xs font-medium border transition-colors",
                      noiseBandwidthMode === 'narrowband'
                        ? "bg-primary/10 border-primary text-primary"
                        : "bg-transparent border-border hover:border-primary/50"
                    )}
                  >
                    窄带
                  </button>
                </div>
                <p className="text-[10px] text-muted-foreground mt-1">
                  {noiseBandwidthMode === 'broadband' && '宽频带噪声，覆盖较宽频率范围'}
                  {noiseBandwidthMode === 'narrowband' && '窄频带噪声，集中在特定频率'}
                </p>
              </div>
              
              {/* Noise Volume - Hidden for simplicity */}
              {/* 
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-medium text-muted-foreground uppercase">音量</label>
                  <span className="font-mono text-sm font-bold text-primary bg-primary/10 px-2 py-1 rounded">{noiseVolume}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={noiseVolume}
                  onChange={(e) => setNoiseVolume(Number(e.target.value))}
                  className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
                />
              </div> 
              */}
              
              {/* Filter Controls */}
              <div className="pt-2 border-t border-border/50">
                <div className="flex items-center gap-2 mb-3">
                  <Filter className="w-4 h-4 text-muted-foreground" />
                  <label className="text-xs font-medium text-muted-foreground uppercase">滤波器</label>
                </div>
                
                {/* Filter Type */}
                <div className="grid grid-cols-3 gap-2 mb-4">
                  {(['lowpass', 'bandpass', 'highpass'] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => setFilterType(t)}
                      className={cn(
                        "py-1.5 px-2 rounded-md text-xs font-medium border transition-colors",
                        filterType === t
                          ? "bg-primary/10 border-primary text-primary"
                          : "bg-transparent border-border hover:border-primary/50"
                      )}
                    >
                      {t === 'lowpass' ? '低通' : t === 'highpass' ? '高通' : '带通'}
                    </button>
                  ))}
                </div>
                
                {/* Filter Frequency */}
                <div className="space-y-2 mb-3">
                  <div className="flex justify-between items-center">
                    <label className="text-xs text-muted-foreground">截止频率</label>
                    <span className="font-mono text-xs text-primary">{Math.round(filterFrequency)} Hz</span>
                  </div>
                  <input
                    type="range"
                    min="20"
                    max="20000"
                    step="10"
                    value={filterFrequency}
                    onChange={(e) => setFilterFrequency(Number(e.target.value))}
                    className="w-full h-1.5 bg-secondary rounded-lg appearance-none cursor-pointer accent-accent"
                  />
                </div>
                
                {/* Filter Q */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-xs text-muted-foreground">共振 (Q)</label>
                    <span className="font-mono text-xs text-primary">{filterQ.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.1"
                    max="20"
                    step="0.1"
                    value={filterQ}
                    onChange={(e) => setFilterQ(Number(e.target.value))}
                    className="w-full h-1.5 bg-secondary rounded-lg appearance-none cursor-pointer accent-accent"
                  />
                </div>
              </div>
            </div>
          </div>
          )}
        </div>
        
        {/* --- Master Volume with In-situ Calibration --- */}
        <div className="space-y-3 pt-4 border-t border-border">
          <div className="flex justify-between items-center">
            <label className="text-sm font-medium text-foreground uppercase flex items-center gap-2">
              <Volume2 className="w-4 h-4" /> 匹配响度 (音量)
            </label>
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
          <div className="flex flex-col gap-0.5">
            <p className="text-xs text-muted-foreground">调整整体响度以匹配耳鸣。基于步骤2的校准基准</p>
            <p className="text-xs text-muted-foreground">0% = 0 dB SL（听阈），100% = 60 dB SL（较响）</p>
            <p className="text-xs text-muted-foreground">操作提示：从较低音量开始，逐步增加至最接近的响度</p>
          </div>
          
          {/* Safety Warnings */}
          {(() => {
            // Calculate estimated dB SPL
            // Assumption: calibration threshold at 1kHz typically corresponds to ~40 dB SPL for normal hearing
            // This is an approximation and actual SPL depends on device, headphones, and individual hearing
            const threshold = calibrationThresholdDb ?? -60;
            const estimatedSL = (volume / 100) * 60;
            const estimatedDbSPL = threshold + estimatedSL + 40; // Rough conversion to SPL
            
            return (
              <>
                {estimatedDbSPL > 80 && (
                  <div className="mt-3 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-md text-xs text-yellow-700 dark:text-yellow-400 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold mb-1">音量警告</p>
                      <p>当前音量较高（{volume}%），估算约 {Math.round(estimatedDbSPL)} dB SPL。请谨慎使用，避免长时间暴露在高音量下，以免造成听力损伤。</p>
                      <p className="mt-1 text-[10px] opacity-75">注意：此为估算值，实际音量取决于设备、耳机和个人听力。建议在安静环境中使用，并定期休息。</p>
                    </div>
                  </div>
                )}
                
                {frequency > 8000 && estimatedDbSPL > 70 && (
                  <div className="mt-3 p-3 bg-orange-500/10 border border-orange-500/30 rounded-md text-xs text-orange-700 dark:text-orange-400 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold mb-1">高频高音量警告</p>
                      <p>检测到高频（{Math.round(frequency)} Hz）配合较高音量（估算约 {Math.round(estimatedDbSPL)} dB SPL）。高频声音在较高音量下可能引起不适，特别是对于有听觉过敏（Hyperacusis）的用户。建议降低音量或频率。</p>
                    </div>
                  </div>
                )}
              </>
            );
          })()}
        </div>

        {/* --- Modulation & Effects Section --- */}
        <div className={cn("grid gap-8", soundCategory === 'tone' ? "md:grid-cols-2" : "md:grid-cols-1")}>
          
          {/* --- Modulation Control (AM) --- */}
          {soundCategory === 'tone' && (
          <div className="space-y-6 p-6 bg-secondary/20 rounded-lg border border-border/50">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded">步骤 3: 微调质感</span>
            </div>
             <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Zap className="w-5 h-5" /> 幅度调制 (AM)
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
                  <label className="text-xs font-medium text-muted-foreground uppercase">调制速率</label>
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
                  <label className="text-xs font-medium text-muted-foreground uppercase">调制深度</label>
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
          )}
          
          {/* --- Effects Panel --- */}
          <div className="space-y-6 p-6 bg-secondary/20 rounded-lg border border-border/50">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Activity className="w-5 h-5" /> 效果器
            </h3>
            
            {/* Distortion */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <label className="text-xs font-medium text-muted-foreground uppercase">失真</label>
                <span className="font-mono text-sm font-bold text-primary bg-primary/10 px-2 py-1 rounded">{Math.round(distortionAmount * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={distortionAmount}
                onChange={(e) => setDistortionAmount(Number(e.target.value))}
                className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-accent"
              />
            </div>
            
            {/* Reverb */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <label className="text-xs font-medium text-muted-foreground uppercase">混响</label>
                <span className="font-mono text-sm font-bold text-primary bg-primary/10 px-2 py-1 rounded">{Math.round(reverbMix * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={reverbMix}
                onChange={(e) => setReverbMix(Number(e.target.value))}
                className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-accent"
              />
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="pt-6 border-t border-border flex justify-end">
            <button 
                onClick={() => navigate('/wizard/mml')} 
                className="px-8 py-3 bg-primary text-primary-foreground rounded-lg font-bold hover:opacity-90 transition-all flex items-center gap-2"
            >
                下一步：最小掩蔽级测试 <ArrowRight className="w-5 h-5" />
            </button>
        </div>

      </div>
    </div>
  );
}

export default MatchPage;
