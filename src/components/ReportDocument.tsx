import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';

// Register a standard font (optional, but good for Chinese characters if we had a font file, 
// for now using standard Helvetica which doesn't support Chinese well. 
// We will stick to English labels or pinyin/simple text for safety in this MVP 
// unless we load a font. React-pdf standard fonts don't support Chinese.
// For MVP, I will use English labels for the PDF content to avoid tofu characters.)
// Font.register({ family: 'Roboto', src: 'https://cdnjs.cloudflare.com/ajax/libs/ink/3.1.10/fonts/Roboto/roboto-light-webfont.ttf' });

const styles = StyleSheet.create({
  page: {
    flexDirection: 'column',
    backgroundColor: '#FFFFFF',
    padding: 40,
  },
  header: {
    marginBottom: 20,
    borderBottomWidth: 2,
    borderBottomColor: '#112233',
    paddingBottom: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#112233',
  },
  subtitle: {
    fontSize: 12,
    color: '#666666',
    marginTop: 4,
  },
  section: {
    margin: 10,
    padding: 10,
    border: '1pt solid #EEEEEE',
    borderRadius: 4,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333333',
    backgroundColor: '#F0F4F8',
    padding: 4,
  },
  row: {
    flexDirection: 'row',
    marginBottom: 4,
    justifyContent: 'space-between',
  },
  label: {
    fontSize: 12,
    color: '#555555',
  },
  value: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#000000',
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 40,
    right: 40,
    textAlign: 'center',
    fontSize: 10,
    color: '#999999',
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
    paddingTop: 10,
  },
});

interface ReportProps {
  data: {
    frequency: number;
    volume: number; // 0-100
    calibrationDb: number;
    sourceType: string;
    oscillatorType: string;
    noiseType: string;
    isModulation: boolean;
    modRate: number;
    modDepth: number;
    // Filter parameters
    filterFrequency: number;
    filterType: string;
    filterQ: number;
    // Vibrato parameters
    vibratoEnabled: boolean;
    vibratoRate: number;
    vibratoDepth: number;
    // Clinical tests
    mmlVolume: number | null;
    riResult: 'disappeared' | 'partial' | 'unchanged' | 'worsened' | null;
    date: string;
  };
}

export const TinnitusReportDocument = ({ data }: ReportProps) => {
  // Calculate estimated dB SL
  const estimatedSL = Math.round((data.volume / 100) * 60);
  const matchedLoudnessDb = Math.round(data.calibrationDb + estimatedSL);

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.title}>Tinnitus Matching Report (耳鸣匹配报告)</Text>
          <Text style={styles.subtitle}>Generated on {data.date}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Acoustic Parameters (声学参数)</Text>
          
          <View style={styles.row}>
            <Text style={styles.label}>Matched Pitch / Frequency (匹配音高/频率):</Text>
            <Text style={styles.value}>{Math.round(data.frequency)} Hz</Text>
          </View>
          
          <View style={styles.row}>
            <Text style={styles.label}>Matched Loudness / SL (匹配响度/感觉级):</Text>
            <Text style={styles.value}>~{estimatedSL} dB SL</Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>Estimated Absolute Loudness (估算绝对响度):</Text>
            <Text style={styles.value}>{matchedLoudnessDb} dB (Relative to Full Scale)</Text>
          </View>
          
           <View style={styles.row}>
            <Text style={styles.label}>Reference Threshold (参考听阈):</Text>
            <Text style={styles.value}>{data.calibrationDb} dB</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sound Characteristics (声音特征)</Text>
          
          <View style={styles.row}>
            <Text style={styles.label}>Source Type (声源类型):</Text>
            <Text style={styles.value}>{data.sourceType === 'oscillator' ? 'Pure Tone / Oscillator (纯音)' : 'Narrowband Noise (窄带噪声)'}</Text>
          </View>

          {data.sourceType === 'oscillator' ? (
             <View style={styles.row}>
                <Text style={styles.label}>Waveform (波形):</Text>
                <Text style={styles.value}>{data.oscillatorType}</Text>
             </View>
          ) : (
             <View style={styles.row}>
                <Text style={styles.label}>Noise Color (噪声类型):</Text>
                <Text style={styles.value}>{data.noiseType}</Text>
             </View>
          )}

          <View style={styles.row}>
            <Text style={styles.label}>Modulation / Complexity (调制/复杂度):</Text>
            <Text style={styles.value}>{data.isModulation ? 'Enabled (已启用)' : 'None / Steady (无/稳定)'}</Text>
          </View>

          {data.isModulation && (
            <>
              <View style={styles.row}>
                <Text style={styles.label}>Modulation Rate (调制速率):</Text>
                <Text style={styles.value}>{data.modRate} Hz</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.label}>Modulation Depth (调制深度):</Text>
                <Text style={styles.value}>{Math.round(data.modDepth * 100)}%</Text>
              </View>
            </>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Clinical Data (临床数据)</Text>
          
          {data.sourceType === 'oscillator' && data.vibratoEnabled && (
            <>
              <View style={styles.row}>
                <Text style={styles.label}>Vibrato / FM Enabled (颤音/调频):</Text>
                <Text style={styles.value}>Yes (是)</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.label}>Vibrato Rate (颤音速率):</Text>
                <Text style={styles.value}>{data.vibratoRate.toFixed(1)} Hz</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.label}>Vibrato Depth (颤音深度):</Text>
                <Text style={styles.value}>{data.vibratoDepth.toFixed(0)} Hz</Text>
              </View>
            </>
          )}
          
          {data.sourceType === 'noise' && (
            <>
              <View style={styles.row}>
                <Text style={styles.label}>Center Frequency (中心频率):</Text>
                <Text style={styles.value}>{Math.round(data.filterFrequency)} Hz</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.label}>Filter Type (滤波器类型):</Text>
                <Text style={styles.value}>{data.filterType}</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.label}>Bandwidth / Q-factor (带宽/Q因子):</Text>
                <Text style={styles.value}>{data.filterQ.toFixed(1)}</Text>
              </View>
            </>
          )}
          
          {data.mmlVolume !== null && (
            <>
              <View style={styles.row}>
                <Text style={styles.label}>Minimum Masking Level / MML (最小掩蔽级):</Text>
                <Text style={styles.value}>{data.mmlVolume}% (~{Math.round((data.mmlVolume / 100) * 60)} dB SL)</Text>
              </View>
            </>
          )}
          
          {data.riResult !== null && (
            <View style={styles.row}>
              <Text style={styles.label}>Residual Inhibition / RI (残余抑制):</Text>
              <Text style={styles.value}>
                {data.riResult === 'disappeared' && 'Disappeared (完全消失)'}
                {data.riResult === 'partial' && 'Partial Reduction (部分减弱)'}
                {data.riResult === 'unchanged' && 'Unchanged (无变化)'}
                {data.riResult === 'worsened' && 'Worsened (加重)'}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.footer}>
          <Text>This report is generated by the Tinnitus Sound Matcher Web App.</Text>
          <Text>It is intended for informational purposes only and does not constitute a medical diagnosis.</Text>
        </View>
      </Page>
    </Document>
  );
};

