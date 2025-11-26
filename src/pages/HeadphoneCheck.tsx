import { useState } from 'react';
import { useAudioStore } from '../store/useAudioStore';
import { useNavigate } from 'react-router-dom';
import { Headphones, Ear, CheckCircle, XCircle, Volume2 } from 'lucide-react';
import { cn } from '../lib/utils';

export default function HeadphoneCheck() {
  const { playTestTone } = useAudioStore();
  const navigate = useNavigate();
  
  const [step, setStep] = useState<'intro' | 'testing' | 'success' | 'fail'>('intro');
  const [currentTestSide, setCurrentTestSide] = useState<'left' | 'right' | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [testCount, setTestCount] = useState(0);

  const startTest = () => {
    setStep('testing');
    playNextTone();
  };

  const playNextTone = () => {
    if (testCount >= 3) {
      finishTest();
      return;
    }
    
    // Random side: 0 = Left, 1 = Right
    const isRight = Math.random() > 0.5;
    const side = isRight ? 'right' : 'left';
    setCurrentTestSide(side);
    
    // Play tone pan: -1 for left, 1 for right
    playTestTone(isRight ? 1 : -1);
  };

  const handleUserChoice = (choice: 'left' | 'right') => {
    const isCorrect = choice === currentTestSide;
    
    if (isCorrect) {
      setCorrectCount(prev => prev + 1);
    }
    setTestCount(prev => prev + 1);

    // Delay slightly before next tone
    setTimeout(() => {
      if (testCount + 1 >= 3) {
        // Check result immediately after 3rd attempt
        if (isCorrect && correctCount >= 2) { // 3 out of 3 correct implies success, but allow 1 mistake? Let's strict: 3/3
             // Logic here is tricky because setState is async.
             // Better to just increment and check in render or useEffect, but simple logic:
             // If this was the 3rd test, we are done.
             setStep(correctCount + (isCorrect ? 1 : 0) === 3 ? 'success' : 'fail');
        } else {
             setStep('fail');
        }
      } else {
        playNextTone();
      }
    }, 500);
  };

  const finishTest = () => {
    if (correctCount === 3) {
      setStep('success');
    } else {
      setStep('fail');
    }
  };

  return (
    <div className="min-h-screen bg-background p-6 flex flex-col items-center justify-center">
      <div className="max-w-lg w-full space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold text-primary flex items-center justify-center gap-2">
            <Headphones className="w-6 h-6" /> 耳机佩戴检测
          </h2>
          <p className="text-muted-foreground">步骤 1/5</p>
        </div>

        {/* Content Area */}
        <div className="bg-card border border-border rounded-xl p-8 shadow-sm min-h-[300px] flex flex-col items-center justify-center text-center">
          
          {step === 'intro' && (
            <div className="space-y-6">
              <p className="text-lg">
                为了确保匹配结果准确，我们需要确认您已正确佩戴立体声耳机，并未开启单声道音频模式。
              </p>
              <button 
                onClick={startTest}
                className="px-8 py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:opacity-90 transition-all"
              >
                开始测试
              </button>
            </div>
          )}

          {step === 'testing' && (
            <div className="space-y-8 w-full">
              <div className="space-y-2">
                <h3 className="text-xl font-semibold">您在哪一侧听到了声音？</h3>
                <p className="text-sm text-muted-foreground">测试进度: {testCount + 1}/3</p>
              </div>
              
              <div className="flex gap-6 justify-center">
                <button
                  onClick={() => handleUserChoice('left')}
                  className="flex-1 py-8 border-2 border-border rounded-xl hover:border-primary hover:bg-primary/5 transition-all flex flex-col items-center gap-3 group"
                >
                  <Ear className="w-8 h-8 text-muted-foreground group-hover:text-primary" />
                  <span className="font-bold">左耳 (Left)</span>
                </button>
                
                <button
                  onClick={() => handleUserChoice('right')}
                  className="flex-1 py-8 border-2 border-border rounded-xl hover:border-primary hover:bg-primary/5 transition-all flex flex-col items-center gap-3 group"
                >
                  <Ear className="w-8 h-8 text-muted-foreground group-hover:text-primary transform scale-x-[-1]" />
                  <span className="font-bold">右耳 (Right)</span>
                </button>
              </div>
              
              <button 
                onClick={() => playTestTone(currentTestSide === 'left' ? -1 : 1)}
                className="text-sm text-primary hover:underline flex items-center justify-center gap-1"
              >
                <Volume2 className="w-4 h-4" /> 再听一次
              </button>
            </div>
          )}

          {step === 'success' && (
            <div className="space-y-6">
              <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold">检测通过</h3>
                <p className="text-muted-foreground">耳机佩戴正常。</p>
              </div>
              <button 
                onClick={() => navigate('/wizard/calibration')}
                className="px-8 py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:opacity-90 transition-all w-full"
              >
                下一步：听阈校准
              </button>
            </div>
          )}

          {step === 'fail' && (
            <div className="space-y-6">
              <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto">
                <XCircle className="w-8 h-8 text-red-600" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold">检测未通过</h3>
                <p className="text-muted-foreground text-sm">
                  我们检测到您可能使用了外放，或者左右声道不分。请检查设备连接。
                </p>
              </div>
              <div className="flex gap-4">
                <button 
                  onClick={() => { setCorrectCount(0); setTestCount(0); startTest(); }}
                  className="flex-1 px-4 py-3 border border-border rounded-lg font-semibold hover:bg-secondary transition-all"
                >
                  重试
                </button>
                <button 
                  onClick={() => navigate('/wizard/calibration')}
                  className="px-4 py-3 text-muted-foreground text-sm hover:underline"
                >
                  跳过 (不推荐)
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

