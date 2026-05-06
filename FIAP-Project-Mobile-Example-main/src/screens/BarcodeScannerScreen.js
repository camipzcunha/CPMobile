import { useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { colors, shadow } from '../theme';

function ButtonApp({ title, onPress, variant = 'primary' }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variant === 'secondary' && styles.secondaryButton,
        pressed && styles.buttonPressed,
      ]}
    >
      <Text style={styles.buttonText}>{title}</Text>
    </Pressable>
  );
}

export default function BarcodeScannerScreen({ navigation, route }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [manualCode, setManualCode] = useState('');
  const draft = route.params?.draft || {};

  function returnToHome(data) {
    navigation.navigate({
      name: 'Home',
      params: {
        scannedBarcode: data,
        draft,
      },
      merge: true,
    });
  }

  function handleBarcodeScanned({ data }) {
    if (scanned) return;

    setScanned(true);

    Alert.alert('Código lido', String(data), [
      {
        text: 'OK',
        onPress: () => returnToHome(String(data)),
      },
    ]);
  }

  function handleManualCode() {
    if (!manualCode.trim()) {
      Alert.alert('Atenção', 'Digite um código para continuar.');
      return;
    }

    returnToHome(manualCode.trim());
  }

  if (!permission) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.message}>Carregando permissões da câmera...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.centerContainer}>
        <View style={styles.card}>
          <Text style={styles.title}>Permissão da câmera</Text>
          <Text style={styles.message}>Precisamos da permissão da câmera para ler o código de barras.</Text>
          <ButtonApp title="Permitir acesso à câmera" onPress={requestPermission} />
          <ButtonApp title="Voltar" onPress={() => navigation.goBack()} variant="secondary" />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.cameraWrapper}>
        <CameraView
          style={styles.camera}
          facing="back"
          onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
          barcodeScannerSettings={{
            barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39', 'qr'],
          }}
        />
      </View>

      <View style={styles.bottomCard}>
        <Text style={styles.title}>Leitor de Código de Barras</Text>
        <Text style={styles.message}>Aponte a câmera para o código. Seus dados preenchidos serão preservados ao voltar.</Text>

        {Platform.OS === 'web' && (
          <View style={styles.manualArea}>
            <TextInput
              placeholder="Ou digite o código manualmente"
              placeholderTextColor={colors.muted}
              value={manualCode}
              onChangeText={setManualCode}
              keyboardType="numeric"
              style={styles.input}
            />
            <ButtonApp title="Usar código digitado" onPress={handleManualCode} variant="secondary" />
          </View>
        )}

        {scanned && <ButtonApp title="Ler novamente" onPress={() => setScanned(false)} />}
        <ButtonApp title="Voltar sem alterar" onPress={() => navigation.goBack()} variant="secondary" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  centerContainer: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: colors.background },
  cameraWrapper: { flex: 1, overflow: 'hidden', margin: 16, borderRadius: 22, backgroundColor: '#000' },
  camera: { flex: 1 },
  bottomCard: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    gap: 10,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow,
  },
  card: { backgroundColor: colors.card, borderRadius: 22, padding: 22, gap: 10, borderWidth: 1, borderColor: colors.border, ...shadow },
  title: { fontSize: 22, fontWeight: '800', color: colors.primaryDark },
  message: { color: colors.muted, lineHeight: 20, fontSize: 15 },
  manualArea: { gap: 10, marginTop: 4 },
  input: { borderWidth: 1, borderColor: colors.border, backgroundColor: '#F8FDFF', color: colors.text, padding: 12, borderRadius: 12, fontSize: 16 },
  button: { backgroundColor: colors.primary, paddingVertical: 13, borderRadius: 12, alignItems: 'center' },
  secondaryButton: { backgroundColor: colors.secondary },
  buttonPressed: { opacity: 0.75 },
  buttonText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
});
