import { useState, useEffect, useRef } from 'react';
import { useAudioStore } from '../store/useAudioStore';
import { useNavigate } from 'react-router-dom';
import { Clock, Play, ArrowRight, AlertCircle, CheckCircle } from 'lucide-react';
import { cn } from '../lib/utils';

type RIResult = 'disappeared' | 'partial' | 'unchanged' | 'worsened';

export default function RIPage() {
  const navigate = useNavigate();
  const {
    togglePlay,
    stop,
    isPlaying,
    volume,
    setVolume,
    mmlVolume,
    riResult,
    setRiResult
  } = useAudioStore();

  const [phase, setPhase] = useState<'intro' | 'masking' | 'survey' | 'complete'>('intro');
  const [timeRemaining, setTimeRemaining] = useState(60);
  const [selectedResult, setSelectedResult] = useState<RIResult | null>(riResult);
  const maskingStartedRef = useRef(false);

  // Calculate masking volume (MML + 10dB, capped at 100)
  const mmlVolumeValue = mmlVolume ?? volume;
  const mmlDbSL = (mmlVolumeValue / 100) * 60;
  const maskingDbSL = Math.min(60, mmlDbSL + 10); // Add 10dB SL, cap at 60dB SL
  const maskingVolume = Math.min(100, Math.round((maskingDbSL / 60) * 100));

  useEffect(() => {
    // Set volume to masking level when phase changes to 'masking'
    if (phase === 'masking' && !maskingStartedRef.current) {
      maskingStartedRef.current = true;
      setVolume(maskingVolume);
      if (!isPlaying) {
        togglePlay();
      }
    } else if (phase !== 'masking') {
      maskingStartedRef.current = false;
    }
  }, [phase, maskingVolume, setVolume, togglePlay, isPlaying]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    
    if (phase === 'masking' && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            // Timer finished
            stop();
            setPhase('survey');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [phase, timeRemaining, stop]);

  const handleStartMasking = () => {
    setPhase('masking');
    setTimeRemaining(60);
  };

  const handleResultSelect = (result: RIResult) => {
    setSelectedResult(result);
  };

  const handleConfirm = () => {
    if (selectedResult) {
      setRiResult(selectedResult);
      setPhase('complete');
    }
  };

  const handleNext = () => {
    navigate('/wizard/report');
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-background text-foreground p-6 flex flex-col items-center justify-center">
      <div className="max-w-2xl w-full space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold text-primary flex items-center justify-center gap-2">
            <Clock className="w-6 h-6" /> 残余抑制 (RI)
          </h2>
          <p className="text-muted-foreground">步骤 5/6: 测试掩蔽后耳鸣的暂时性抑制</p>
        </div>

        {/* Content */}
        <div className="bg-card border border-border rounded-xl p-8 shadow-sm space-y-6">
          
          {phase === 'intro' && (
            <div className="space-y-6">
              <div className="bg-secondary/50 p-4 rounded-lg flex gap-3 items-start text-sm text-muted-foreground">
                <AlertCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-foreground mb-2">测试说明：</p>
                  <p>
                    残余抑制（Residual Inhibition）测试用于评估掩蔽声音停止后，您的耳鸣是否会出现暂时性减弱或消失。
                    <br/><br/>
                    <strong>测试流程：</strong>
                    <br/>1. 系统将播放掩蔽声音（MML + 10 dB）持续 60 秒
                    <br/>2. 声音停止后，请立即评估您的耳鸣状态
                    <br/>3. 选择最符合您当前感受的选项
                  </p>
                </div>
              </div>

              <div className="bg-primary/10 border border-primary/20 rounded-lg p-4">
                <p className="text-sm font-semibold mb-2">掩蔽参数：</p>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">MML:</span>
                    <span className="font-mono font-bold">{mmlVolumeValue}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">掩蔽音量:</span>
                    <span className="font-mono font-bold">{maskingVolume}%</span>
                  </div>
                </div>
              </div>

              <button
                onClick={handleStartMasking}
                className="w-full py-4 bg-primary text-primary-foreground rounded-lg font-bold hover:opacity-90 transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2"
              >
                <Play className="w-5 h-5" />
                开始 60 秒掩蔽
              </button>
            </div>
          )}

          {phase === 'masking' && (
            <div className="space-y-6 text-center">
              <div className="bg-primary/10 border border-primary/20 rounded-lg p-8">
                <Clock className="w-16 h-16 text-primary mx-auto mb-4" />
                <p className="text-lg font-semibold mb-2">掩蔽进行中</p>
                <p className="text-4xl font-bold text-primary font-mono mb-4">
                  {formatTime(timeRemaining)}
                </p>
                <p className="text-sm text-muted-foreground">
                  请保持安静，仔细聆听掩蔽声音
                </p>
              </div>

              <button
                onClick={() => {
                  stop();
                  setPhase('survey');
                }}
                className="w-full py-3 border border-border text-muted-foreground rounded-lg hover:bg-secondary transition-all"
              >
                提前结束掩蔽
              </button>
            </div>
          )}

          {phase === 'survey' && (
            <div className="space-y-6">
              <div className="bg-secondary/50 p-4 rounded-lg text-center">
                <p className="font-semibold mb-2">掩蔽已停止</p>
                <p className="text-sm text-muted-foreground">
                  请立即评估：您的耳鸣现在处于什么状态？
                </p>
              </div>

              <div className="space-y-3">
                {([
                  { value: 'disappeared' as RIResult, label: '完全消失', description: '耳鸣暂时完全听不到了' },
                  { value: 'partial' as RIResult, label: '部分减弱', description: '耳鸣明显减弱，但仍能听到' },
                  { value: 'unchanged' as RIResult, label: '无变化', description: '耳鸣与之前相同，没有变化' },
                  { value: 'worsened' as RIResult, label: '加重', description: '耳鸣比之前更明显或更响' }
                ]).map((option) => (
                  <button
                    key={option.value}
                    onClick={() => handleResultSelect(option.value)}
                    className={cn(
                      "w-full p-4 rounded-lg border-2 text-left transition-all",
                      selectedResult === option.value
                        ? "border-primary bg-primary/10 shadow-md"
                        : "border-border hover:border-primary/50 hover:bg-secondary/50"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "w-5 h-5 rounded-full border-2 flex items-center justify-center",
                        selectedResult === option.value
                          ? "border-primary bg-primary"
                          : "border-border"
                      )}>
                        {selectedResult === option.value && (
                          <div className="w-3 h-3 rounded-full bg-primary-foreground" />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold">{option.label}</p>
                        <p className="text-xs text-muted-foreground">{option.description}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              <button
                onClick={handleConfirm}
                disabled={!selectedResult}
                className={cn(
                  "w-full py-4 rounded-lg font-bold transition-all flex items-center justify-center gap-2",
                  selectedResult
                    ? "bg-primary text-primary-foreground hover:opacity-90 shadow-lg shadow-primary/20"
                    : "bg-muted text-muted-foreground cursor-not-allowed"
                )}
              >
                <CheckCircle className="w-5 h-5" />
                确认结果
              </button>
            </div>
          )}

          {phase === 'complete' && (
            <div className="space-y-6 animate-in fade-in duration-500">
              <div className="bg-primary/10 border border-primary/20 rounded-lg p-6 text-center">
                <CheckCircle className="w-12 h-12 text-primary mx-auto mb-3" />
                <h3 className="text-lg font-bold mb-2">RI 测试完成</h3>
                <div className="space-y-1 text-sm">
                  <p className="text-muted-foreground">测试结果:</p>
                  <p className="font-semibold text-lg">
                    {riResult === 'disappeared' && '完全消失'}
                    {riResult === 'partial' && '部分减弱'}
                    {riResult === 'unchanged' && '无变化'}
                    {riResult === 'worsened' && '加重'}
                  </p>
                </div>
              </div>

              <button
                onClick={handleNext}
                className="w-full py-4 bg-primary text-primary-foreground rounded-lg font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2"
              >
                查看完整报告 <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

