import { useEffect, useState } from 'react';
import { Text, View, StyleSheet } from 'react-native';
import { setAudioModeAsync } from 'expo-audio';
import * as MediaLibrary from 'expo-media-library';

export default function Home() {
  const [status, setStatus] = useState('Loading...');

  useEffect(() => {
    (async () => {
      try {
        // Test expo-audio
        await setAudioModeAsync({
          shouldPlayInBackground: false,
          playsInSilentMode: true,
        });
        console.log('Audio mode set OK');

        // Test expo-media-library permissions
        const perm = await MediaLibrary.requestPermissionsAsync();
        console.log('MediaLibrary permissions:', perm.status);

        // Test getting assets
        if (perm.status === 'granted') {
          const assets = await MediaLibrary.getAssetsAsync({
            first: 10,
            mediaType: 'audio',
          });
          console.log('Got assets:', assets.assets.length);
        }

        setStatus('Step 2: Audio + MediaLibrary work!');
      } catch (e: any) {
        setStatus(`ERROR: ${e?.message || String(e)}`);
        console.error('Step 2 error:', e);
      }
    })();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.text}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },
  text: { fontSize: 18, fontWeight: '600', textAlign: 'center' },
});