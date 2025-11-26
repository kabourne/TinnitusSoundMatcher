import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer';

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
          <Text style={styles.title}>Tinnitus Matching Report</Text>
          <Text style={styles.subtitle}>Generated on {data.date}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Acoustic Parameters</Text>
          
          <View style={styles.row}>
            <Text style={styles.label}>Matched Pitch (Frequency):</Text>
            <Text style={styles.value}>{Math.round(data.frequency)} Hz</Text>
          </View>
          
          <View style={styles.row}>
            <Text style={styles.label}>Matched Loudness (SL):</Text>
            <Text style={styles.value}>~{estimatedSL} dB SL</Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>Estimated Absolute Loudness:</Text>
            <Text style={styles.value}>{matchedLoudnessDb} dB (Relative to Full Scale)</Text>
          </View>
          
           <View style={styles.row}>
            <Text style={styles.label}>Reference Threshold:</Text>
            <Text style={styles.value}>{data.calibrationDb} dB</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sound Characteristics</Text>
          
          <View style={styles.row}>
            <Text style={styles.label}>Source Type:</Text>
            <Text style={styles.value}>{data.sourceType === 'oscillator' ? 'Pure Tone / Oscillator' : 'Narrowband Noise'}</Text>
          </View>

          {data.sourceType === 'oscillator' ? (
             <View style={styles.row}>
                <Text style={styles.label}>Waveform:</Text>
                <Text style={styles.value}>{data.oscillatorType}</Text>
             </View>
          ) : (
             <View style={styles.row}>
                <Text style={styles.label}>Noise Color:</Text>
                <Text style={styles.value}>{data.noiseType}</Text>
             </View>
          )}

          <View style={styles.row}>
            <Text style={styles.label}>Modulation (Complexity):</Text>
            <Text style={styles.value}>{data.isModulation ? 'Enabled' : 'None (Steady)'}</Text>
          </View>

          {data.isModulation && (
            <>
              <View style={styles.row}>
                <Text style={styles.label}>Modulation Rate:</Text>
                <Text style={styles.value}>{data.modRate} Hz</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.label}>Modulation Depth:</Text>
                <Text style={styles.value}>{Math.round(data.modDepth * 100)}%</Text>
              </View>
            </>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Clinical Data</Text>
          
          {data.sourceType === 'oscillator' && data.vibratoEnabled && (
            <>
              <View style={styles.row}>
                <Text style={styles.label}>Vibrato (FM) Enabled:</Text>
                <Text style={styles.value}>Yes</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.label}>Vibrato Rate:</Text>
                <Text style={styles.value}>{data.vibratoRate.toFixed(1)} Hz</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.label}>Vibrato Depth:</Text>
                <Text style={styles.value}>{data.vibratoDepth.toFixed(0)} Hz</Text>
              </View>
            </>
          )}
          
          {data.sourceType === 'noise' && (
            <>
              <View style={styles.row}>
                <Text style={styles.label}>Center Frequency:</Text>
                <Text style={styles.value}>{Math.round(data.filterFrequency)} Hz</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.label}>Filter Type:</Text>
                <Text style={styles.value}>{data.filterType}</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.label}>Bandwidth (Q-factor):</Text>
                <Text style={styles.value}>{data.filterQ.toFixed(1)}</Text>
              </View>
            </>
          )}
          
          {data.mmlVolume !== null && (
            <>
              <View style={styles.row}>
                <Text style={styles.label}>Minimum Masking Level (MML):</Text>
                <Text style={styles.value}>{data.mmlVolume}% (~{Math.round((data.mmlVolume / 100) * 60)} dB SL)</Text>
              </View>
            </>
          )}
          
          {data.riResult !== null && (
            <View style={styles.row}>
              <Text style={styles.label}>Residual Inhibition (RI):</Text>
              <Text style={styles.value}>
                {data.riResult === 'disappeared' && 'Disappeared'}
                {data.riResult === 'partial' && 'Partial Reduction'}
                {data.riResult === 'unchanged' && 'Unchanged'}
                {data.riResult === 'worsened' && 'Worsened'}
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

