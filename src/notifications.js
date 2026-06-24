import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function configureFallNotifications() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('fall-alerts', {
      name: 'Alertas de queda',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 300, 180, 300],
      lightColor: '#d92d20',
    });
  }

  const existing = await Notifications.getPermissionsAsync();
  if (existing.status === 'granted') {
    return 'permitidas';
  }

  const requested = await Notifications.requestPermissionsAsync();
  return requested.status === 'granted' ? 'permitidas' : 'bloqueadas';
}

export async function sendFallNotification(event) {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Possivel queda detectada',
      body: `Pico de ${event.magnitude.toFixed(2)} g as ${event.detectedAt}. ${event.reason}.`,
      sound: 'default',
      data: {
        detectedAt: event.detectedAt,
        magnitude: event.magnitude,
        reason: event.reason,
      },
    },
    trigger: null,
  });
}
