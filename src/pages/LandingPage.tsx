import { useState } from 'react';
import { useAudioStore } from '../store/useAudioStore';
import { ArrowRight, Headphones, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function LandingPage() {
  const { initializeAudio } = useAudioStore();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  const handleStart = async () => {
    try {
      setError(null);
      await initializeAudio();
      navigate('/wizard/headphone-check');
    } catch (err) {
      console.error('Failed to initialize audio:', err);
      setError('音频初始化失败。请确保浏览器支持音频，并允许音频权限。');
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gradient-to-b from-background to-secondary/20">
      <div className="max-w-md text-center space-y-8">
        
        <div className="mx-auto w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center">
          <Headphones className="w-10 h-10 text-primary" />
        </div>

        <div className="space-y-4">
          <h1 className="text-4xl font-bold tracking-tight text-primary">
            耳鸣声音匹配器
          </h1>
          <p className="text-lg text-muted-foreground leading-relaxed">
            专业的耳鸣评估工具。我们将引导您匹配耳鸣的频率、响度和特性，生成标准化的医疗报告。
          </p>
        </div>

        <div className="bg-card border border-border p-6 rounded-xl text-left space-y-3 shadow-sm">
          <h3 className="font-semibold text-foreground">开始前准备：</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex gap-2">
              <span className="text-primary">•</span> 请务必佩戴立体声耳机
            </li>
            <li className="flex gap-2">
              <span className="text-primary">•</span> 寻找一个安静的环境
            </li>
            <li className="flex gap-2">
              <span className="text-primary">•</span> 关闭其他音频播放软件
            </li>
          </ul>
        </div>

        <button 
          onClick={handleStart}
          className="w-full py-4 bg-primary text-primary-foreground rounded-lg font-bold text-lg hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-lg hover:translate-y-[-2px]"
        >
          开始评估 <ArrowRight className="w-5 h-5" />
        </button>
        
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 flex items-start gap-3 text-sm text-red-600 dark:text-red-400">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <p>{error}</p>
          </div>
        )}
        
        <p className="text-xs text-muted-foreground">
          本工具仅供辅助记录，不能替代专业医生的临床诊断。
        </p>
      </div>
    </div>
  );
}

