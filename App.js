import { StatusBar } from 'expo-status-bar';
import { Accelerometer } from 'expo-sensors';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  Text,
  Vibration,
  View,
} from 'react-native';

import { createFallDetector, formatG, getRiskLevel } from './src/fallDetector';
import {
  configureFallNotifications,
  sendFallNotification,
} from './src/notifications';
import { styles } from './src/styles';

const SENSOR_INTERVAL_MS = 120;

export default function App() {
  const detectorRef = useRef(createFallDetector());
  const lastEventRef = useRef(null);
  const [isMonitoring, setIsMonitoring] = useState(true);
  const [isSensorAvailable, setIsSensorAvailable] = useState(null);
  const [notificationStatus, setNotificationStatus] = useState('verificando');
  const [reading, setReading] = useState({ x: 0, y: 0, z: 0, magnitude: 0 });
  const [detectorStatus, setDetectorStatus] = useState({
    phase: 'monitoring',
    message: 'Monitorando movimentos do aparelho.',
  });
  const [fallEvents, setFallEvents] = useState([]);

  useEffect(() => {
    configureFallNotifications()
      .then(setNotificationStatus)
      .catch(() => setNotificationStatus('erro ao configurar'));
    Accelerometer.isAvailableAsync().then(setIsSensorAvailable);
  }, []);

  useEffect(() => {
    if (!isMonitoring || !isSensorAvailable) {
      return undefined;
    }

    Accelerometer.setUpdateInterval(SENSOR_INTERVAL_MS);
    const subscription = Accelerometer.addListener((sample) => {
      const result = detectorRef.current.update(sample);
      setReading(result.reading);
      setDetectorStatus(result.status);

      if (result.event) {
        lastEventRef.current = result.event;
        setFallEvents((events) => [result.event, ...events].slice(0, 5));
        triggerAlarm(result.event, notificationStatus, setNotificationStatus);
      }
    });

    return () => subscription.remove();
  }, [isMonitoring, isSensorAvailable, notificationStatus]);

  const riskLevel = useMemo(
    () => getRiskLevel(reading.magnitude, detectorStatus.phase),
    [reading.magnitude, detectorStatus.phase]
  );

  function resetEvents() {
    detectorRef.current.reset();
    lastEventRef.current = null;
    setFallEvents([]);
    setDetectorStatus({
      phase: 'monitoring',
      message: 'Monitorando movimentos do aparelho.',
    });
  }

  function testAlarm() {
    const event = {
      id: Date.now(),
      detectedAt: new Date().toLocaleTimeString('pt-BR'),
      magnitude: reading.magnitude,
      reason: 'Teste manual do alarme',
    };
    lastEventRef.current = event;
    setFallEvents((events) => [event, ...events].slice(0, 5));
    triggerAlarm(event, notificationStatus, setNotificationStatus);
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Detector de queda</Text>
          <Text style={styles.subtitle}>
            Estimativa por acelerometro com alerta local e historico recente.
          </Text>
        </View>

        <View style={[styles.alertPanel, styles[riskLevel.styleKey]]}>
          <Text style={styles.alertLabel}>{riskLevel.label}</Text>
          <Text style={styles.alertValue}>{formatG(reading.magnitude)} g</Text>
          <Text style={styles.alertMessage}>{detectorStatus.message}</Text>
        </View>

        <View style={styles.actions}>
          <Pressable
            onPress={() => setIsMonitoring((value) => !value)}
            style={[styles.button, isMonitoring ? styles.stopButton : styles.startButton]}
          >
            <Text style={styles.buttonText}>
              {isMonitoring ? 'Pausar monitoramento' : 'Retomar monitoramento'}
            </Text>
          </Pressable>
          <Pressable onPress={testAlarm} style={[styles.button, styles.secondaryButton]}>
            <Text style={styles.secondaryButtonText}>Testar alarme</Text>
          </Pressable>
        </View>

        <View style={styles.grid}>
          <MetricCard label="Sensor" value={sensorText(isSensorAvailable)} />
          <MetricCard label="Notificacoes" value={notificationStatus} />
          <MetricCard label="Eixo X" value={`${formatG(reading.x)} g`} />
          <MetricCard label="Eixo Y" value={`${formatG(reading.y)} g`} />
          <MetricCard label="Eixo Z" value={`${formatG(reading.z)} g`} />
          <MetricCard label="Estado" value={phaseText(detectorStatus.phase)} />
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Eventos detectados</Text>
            <Pressable onPress={resetEvents} style={styles.clearButton}>
              <Text style={styles.clearButtonText}>Limpar</Text>
            </Pressable>
          </View>

          {fallEvents.length === 0 ? (
            <Text style={styles.emptyText}>Nenhuma queda estimada nesta sessao.</Text>
          ) : (
            fallEvents.map((event) => (
              <View key={event.id} style={styles.eventItem}>
                <Text style={styles.eventTitle}>Possivel queda as {event.detectedAt}</Text>
                <Text style={styles.eventText}>
                  Pico: {formatG(event.magnitude)} g. Motivo: {event.reason}.
                </Text>
              </View>
            ))
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Criterio usado</Text>
          <Text style={styles.bodyText}>
            O app procura uma queda livre curta seguida por impacto forte. Um impacto
            extremo tambem dispara o alerta, pois pode representar colisao direta.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function MetricCard({ label, value }) {
  return (
    <View style={styles.metricCard}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricValue}>{value}</Text>
    </View>
  );
}

function sensorText(isAvailable) {
  if (isAvailable === null) {
    return 'verificando';
  }
  return isAvailable ? 'ativo' : 'indisponivel';
}

function phaseText(phase) {
  const labels = {
    monitoring: 'observando',
    freefall: 'queda livre',
    impact: 'impacto',
    cooldown: 'resfriamento',
  };
  return labels[phase];
}

function triggerAlarm(event, notificationStatus, setNotificationStatus) {
  Vibration.vibrate([0, 300, 180, 300]);

  if (notificationStatus !== 'permitidas') {
    return;
  }

  sendFallNotification(event).catch(() => {
    setNotificationStatus('erro ao notificar');
  });
}
