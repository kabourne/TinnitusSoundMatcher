import { useState } from 'react';
import { PDFViewer, PDFDownloadLink } from '@react-pdf/renderer';
import { useAudioStore } from '../store/useAudioStore';
import { TinnitusReportDocument } from '../components/ReportDocument';
import { FileDown, Home, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function ReportPage() {
  const store = useAudioStore();
  const navigate = useNavigate();
  const [pdfError, setPdfError] = useState<string | null>(null);

  const reportData = {
    frequency: store.frequency,
    volume: store.volume,
    calibrationDb: store.calibrationThresholdDb ?? -60,
    sourceType: store.sourceType,
    oscillatorType: store.oscillatorType,
    noiseType: store.noiseType,
    isModulation: store.isModulationEnabled,
    modRate: store.modulationRate,
    modDepth: store.modulationDepth,
    // Filter parameters (for noise)
    filterFrequency: store.filterFrequency,
    filterType: store.filterType,
    filterQ: store.filterQ,
    // Vibrato parameters (for oscillator)
    vibratoEnabled: store.vibratoEnabled,
    vibratoRate: store.vibratoRate,
    vibratoDepth: store.vibratoDepth,
    // Clinical tests
    mmlVolume: store.mmlVolume,
    riResult: store.riResult,
    date: new Date().toLocaleDateString(),
  };

  return (
    <div className="min-h-screen bg-background p-6 flex flex-col items-center">
      <div className="max-w-4xl w-full space-y-8">
        
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold text-primary">匹配报告</h2>
          <p className="text-muted-foreground">您的耳鸣特征数据已生成</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Sidebar / Summary */}
          <div className="md:col-span-1 space-y-4">
            <div className="bg-card p-6 rounded-xl border border-border shadow-sm space-y-4">
              <h3 className="font-semibold">关键数据预览</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">频率</span>
                  <span className="font-mono font-bold">{Math.round(store.frequency)} Hz</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">响度 (SL)</span>
                  <span className="font-mono font-bold">~{Math.round((store.volume / 100) * 60)} dB</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">类型</span>
                  <span className="font-mono font-bold capitalize">{store.sourceType}</span>
                </div>
              </div>
              
              <div className="pt-4 border-t border-border">
                 <PDFDownloadLink 
                    document={<TinnitusReportDocument data={reportData} />} 
                    fileName={`tinnitus-report-${new Date().toISOString().split('T')[0]}.pdf`}
                    className="flex items-center justify-center gap-2 w-full py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:opacity-90 transition-all"
                 >
                    {({ loading }) => (loading ? '生成中...' : <><FileDown className="w-4 h-4" /> 下载 PDF 报告</>)}
                 </PDFDownloadLink>
              </div>

              <button 
                onClick={() => navigate('/')}
                className="flex items-center justify-center gap-2 w-full py-3 border border-border text-muted-foreground rounded-lg hover:bg-secondary transition-all"
              >
                <Home className="w-4 h-4" /> 返回首页
              </button>
            </div>
          </div>

          {/* PDF Preview */}
          <div className="md:col-span-2 bg-secondary/20 rounded-xl border border-border overflow-hidden h-[600px]">
            {pdfError ? (
              <div className="h-full flex items-center justify-center p-8">
                <div className="text-center space-y-4">
                  <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
                  <div>
                    <h3 className="font-semibold mb-2">PDF 预览失败</h3>
                    <p className="text-sm text-muted-foreground mb-4">{pdfError}</p>
                    <button
                      onClick={() => setPdfError(null)}
                      className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm hover:opacity-90"
                    >
                      重试
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <PDFViewer 
                width="100%" 
                height="100%" 
                className="border-none"
              >
                <TinnitusReportDocument data={reportData} />
              </PDFViewer>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

