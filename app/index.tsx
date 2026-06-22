import { useEffect, useState, useRef } from 'react';
import { Text, View, ScrollView, StyleSheet } from 'react-native';

// Lightweight diagnostic screen — tests each import/init step
// and displays results on screen + writes to a log file.

const LOG_LINES: string[] = [];
function log(msg: string) {
  const ts = new Date().toISOString().split('T')[1]!.split('.')[0];
  const line = `[${ts}] ${msg}`;
  LOG_LINES.push(line);
  console.log(line);
}

export default function Home() {
  const [logs, setLogs] = useState<string[]>([]);
  const [crashed, setCrashed] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  const refresh = () => {
    setLogs([...LOG_LINES]);
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 50);
  };

  useEffect(() => {
    (async () => {
      try {
        log('=== Sonic Diagnostic v3 ===');
        log('Step 0: App mounted OK');
        refresh();

        // Step 1: expo-audio import
        log('Step 1a: importing expo-audio...');
        refresh();
        const audio = await import('expo-audio');
        log('Step 1b: expo-audio imported. exports: ' + Object.keys(audio).join(','));
        refresh();

        // Step 1c: setAudioModeAsync
        log('Step 1d: calling setAudioModeAsync...');
        refresh();
        if (audio.setAudioModeAsync) {
          await audio.setAudioModeAsync({
            shouldPlayInBackground: false,
            playsInSilentMode: true,
          });
          log('Step 1e: setAudioModeAsync OK');
        } else {
          log('Step 1e: setAudioModeAsync not found!');
        }
        refresh();

        // Step 2: expo-media-library import
        log('Step 2a: importing expo-media-library...');
        refresh();
        const ml = await import('expo-media-library');
        log('Step 2b: expo-media-library imported. exports: ' + Object.keys(ml).join(','));
        refresh();

        // Step 2c: requestPermissionsAsync
        log('Step 2c: calling requestPermissionsAsync...');
        refresh();
        const perm = await ml.requestPermissionsAsync();
        log('Step 2d: permissions: ' + perm.status);
        refresh();

        // Step 2e: Query test
        if (perm.status === 'granted') {
          log('Step 2e: creating Query...');
          refresh();
          const q = new ml.Query();
          log('Step 2f: Query created. methods: ' + Object.getOwnPropertyNames(Object.getPrototypeOf(q)).join(','));
          refresh();

          log('Step 2g: building query...');
          const built = q.eq(ml.AssetField.MEDIA_TYPE, ml.MediaType.AUDIO).limit(10);
          log('Step 2h: query built, calling exe()...');
          refresh();

          const assets = await built.exe();
          log('Step 2i: got ' + assets.length + ' audio assets');
          if (assets.length > 0) {
            const a = assets[0];
            log('Step 2j: first asset: ' + JSON.stringify({
              id: a.id,
              filename: a.filename,
              duration: a.duration,
              uri: a.uri,
            }));
          }
        } else {
          log('Step 2e: permission denied, skipping query');
        }
        refresh();

        log('=== ALL STEPS PASSED ===');
        refresh();
      } catch (e: any) {
        log('!!! CRASH: ' + (e?.message || String(e)));
        log('!!! Stack: ' + (e?.stack || 'no stack'));
        setCrashed(true);
        refresh();
      }
    })();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {crashed ? '🔴 Crash Detected' : '🔧 Sonic Diagnostic'}
      </Text>
      <ScrollView
        ref={scrollRef}
        style={styles.logBox}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {logs.map((line, i) => (
          <Text key={i} style={styles.logLine}>{line}</Text>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e', paddingTop: 50 },
  title: { color: '#eee', fontSize: 18, fontWeight: 'bold', textAlign: 'center', padding: 10 },
  logBox: { flex: 1, paddingHorizontal: 12 },
  logLine: { color: '#0f0', fontFamily: 'monospace', fontSize: 12, lineHeight: 18 },
});