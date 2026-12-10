import React, { useRef, useState } from 'react';
import { ActivityIndicator, Linking, View } from 'react-native';
import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import { router, useLocalSearchParams } from 'expo-router';
import { useStore } from '../src/store';
import { lookupBarcode } from '../src/foods';
import { addEntry } from '../src/addEntry';
import { FoodConfirm } from '../src/FoodConfirm';
import { today, type Food, type Meal } from '../src/logic';
import { Button, Card, Screen, T, useTheme } from '../src/ui';

type Phase = { kind: 'scanning' } | { kind: 'looking'; code: string } | { kind: 'found'; food: Food; source: string } | { kind: 'missing'; code: string } | { kind: 'error' };

export default function Scan() {
  const t = useTheme();
  const params = useLocalSearchParams<{ meal?: string; date?: string }>();
  const meal = (params.meal ?? 'Snacks') as Meal;
  const date = params.date ?? today();
  const { state, update } = useStore();
  const [permission, requestPermission] = useCameraPermissions();
  const [phase, setPhase] = useState<Phase>({ kind: 'scanning' });
  const busy = useRef(false);

  const onScan = async ({ data }: BarcodeScanningResult) => {
    if (busy.current) return;
    busy.current = true;
    // Something you've scanned before is instant and works offline.
    const known = state.myFoods.find(f => f.barcode === data);
    if (known) return setPhase({ kind: 'found', food: known, source: 'your saved foods' });
    setPhase({ kind: 'looking', code: data });
    try {
      const hit = await lookupBarcode(data);
      setPhase(hit ? { kind: 'found', food: hit.food, source: hit.source } : { kind: 'missing', code: data });
    } catch {
      setPhase({ kind: 'error' });
    }
  };
  const again = () => { busy.current = false; setPhase({ kind: 'scanning' }); };

  if (!permission) return <Screen><ActivityIndicator /></Screen>;
  if (!permission.granted) {
    return (
      <Screen>
        <Card>
          <T size={17} weight="700">Camera access</T>
          <T>softmax uses the camera only to read barcodes on food packages.</T>
          <Button kind="accent" title="Allow camera" onPress={requestPermission} />
          {!permission.canAskAgain && <T size={13} mute>Camera is turned off for this app. Turn it on in iPhone Settings, then come back.</T>}
        </Card>
      </Screen>
    );
  }

  if (phase.kind === 'scanning') {
    return (
      <View style={{ flex: 1, backgroundColor: '#000' }}>
        <CameraView
          style={{ flex: 1 }}
          facing="back"
          barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e'] }}
          onBarcodeScanned={onScan}
        />
        <View style={{ position: 'absolute', left: 24, right: 24, top: '38%', height: 140, borderWidth: 3, borderColor: '#fff', borderRadius: 16 }} />
        <View style={{ position: 'absolute', bottom: 40, left: 0, right: 0, alignItems: 'center' }}>
          <T color="#fff" weight="700">Point at the barcode on the package</T>
        </View>
      </View>
    );
  }

  return (
    <Screen>
      {phase.kind === 'looking' && <Card><ActivityIndicator color={t.acc} /><T mute style={{ textAlign: 'center' }}>Looking up {phase.code}…</T></Card>}
      {phase.kind === 'found' && (
        <>
          <FoodConfirm
            food={phase.food}
            onBack={again}
            onAdd={q => { update(s => addEntry(s, date, meal, phase.food, q, true)); router.back(); }}
          />
          <T size={13} mute>Check it against the label, since databases can be wrong. Scanned foods are saved to your foods.</T>
          {/* Credit the data source on the screen that shows its data (Open Food Facts' license asks for this). */}
          {phase.source === 'Open Food Facts' ? (
            <T size={13} mute>
              Nutrition data © Open Food Facts contributors, under the Open Database License.{' '}
              <T size={13} color={t.acc} onPress={() => Linking.openURL('https://world.openfoodfacts.org')}>openfoodfacts.org</T>
            </T>
          ) : phase.source === 'USDA' ? (
            <T size={13} mute>
              Nutrition data from{' '}
              <T size={13} color={t.acc} onPress={() => Linking.openURL('https://fdc.nal.usda.gov')}>USDA FoodData Central</T>.
            </T>
          ) : (
            <T size={13} mute>From your saved foods.</T>
          )}
        </>
      )}
      {phase.kind === 'missing' && (
        <Card>
          <T size={17} weight="700">Not in the database yet</T>
          <T>Barcode {phase.code} isn't in USDA or Open Food Facts, or has no calorie info. Add it with Quick add instead.</T>
          <Button kind="accent" title="Quick add" onPress={() => router.replace({ pathname: '/add-food', params: { meal, date } })} />
          <Button kind="ghost" title="Scan again" onPress={again} />
        </Card>
      )}
      {phase.kind === 'error' && (
        <Card>
          <T size={17} weight="700">Couldn't look that up</T>
          <T>Check your internet connection and try again.</T>
          <Button kind="accent" title="Scan again" onPress={again} />
        </Card>
      )}
    </Screen>
  );
}
