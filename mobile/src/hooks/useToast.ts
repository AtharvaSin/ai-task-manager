import Toast from 'react-native-toast-message';
import * as Haptics from 'expo-haptics';

type ToastType = 'success' | 'error' | 'info' | 'warning';

interface ToastOptions {
  title: string;
  message?: string;
  duration?: number;
  haptic?: boolean;
}

export const useToast = () => {
  const showToast = (type: ToastType, options: ToastOptions) => {
    const { title, message, duration = 3000, haptic = true } = options;

    // Trigger haptic feedback based on toast type
    if (haptic) {
      switch (type) {
        case 'success':
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          break;
        case 'error':
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          break;
        case 'warning':
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          break;
        default:
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    }

    Toast.show({
      type,
      text1: title,
      text2: message,
      visibilityTime: duration,
      position: 'top',
      topOffset: 60,
    });
  };

  return {
    success: (options: ToastOptions) => showToast('success', options),
    error: (options: ToastOptions) => showToast('error', options),
    info: (options: ToastOptions) => showToast('info', options),
    warning: (options: ToastOptions) => showToast('warning', options),
    hide: () => Toast.hide(),
  };
};

// Standalone toast functions for use outside of React components
export const toast = {
  success: (title: string, message?: string) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Toast.show({
      type: 'success',
      text1: title,
      text2: message,
      visibilityTime: 3000,
      position: 'top',
      topOffset: 60,
    });
  },
  error: (title: string, message?: string) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    Toast.show({
      type: 'error',
      text1: title,
      text2: message,
      visibilityTime: 4000,
      position: 'top',
      topOffset: 60,
    });
  },
  info: (title: string, message?: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Toast.show({
      type: 'info',
      text1: title,
      text2: message,
      visibilityTime: 3000,
      position: 'top',
      topOffset: 60,
    });
  },
  warning: (title: string, message?: string) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    Toast.show({
      type: 'warning',
      text1: title,
      text2: message,
      visibilityTime: 3500,
      position: 'top',
      topOffset: 60,
    });
  },
  hide: () => Toast.hide(),
};
