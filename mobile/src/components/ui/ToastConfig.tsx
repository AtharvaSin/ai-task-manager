import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { CheckCircle, AlertCircle, Info, XCircle } from 'lucide-react-native';
import { BaseToast, ErrorToast, ToastConfig as ToastConfigType } from 'react-native-toast-message';
import { useTheme } from '../../theme';

interface ToastContentProps {
  text1?: string;
  text2?: string;
}

const SuccessToast: React.FC<ToastContentProps> = ({ text1, text2 }) => {
  return (
    <View style={[styles.toastContainer, styles.successToast]}>
      <CheckCircle size={22} color="#fff" />
      <View style={styles.textContainer}>
        {text1 && <Text style={styles.text1}>{text1}</Text>}
        {text2 && <Text style={styles.text2}>{text2}</Text>}
      </View>
    </View>
  );
};

const ErrorToastComponent: React.FC<ToastContentProps> = ({ text1, text2 }) => {
  return (
    <View style={[styles.toastContainer, styles.errorToast]}>
      <XCircle size={22} color="#fff" />
      <View style={styles.textContainer}>
        {text1 && <Text style={styles.text1}>{text1}</Text>}
        {text2 && <Text style={styles.text2}>{text2}</Text>}
      </View>
    </View>
  );
};

const InfoToastComponent: React.FC<ToastContentProps> = ({ text1, text2 }) => {
  return (
    <View style={[styles.toastContainer, styles.infoToast]}>
      <Info size={22} color="#fff" />
      <View style={styles.textContainer}>
        {text1 && <Text style={styles.text1}>{text1}</Text>}
        {text2 && <Text style={styles.text2}>{text2}</Text>}
      </View>
    </View>
  );
};

const WarningToastComponent: React.FC<ToastContentProps> = ({ text1, text2 }) => {
  return (
    <View style={[styles.toastContainer, styles.warningToast]}>
      <AlertCircle size={22} color="#fff" />
      <View style={styles.textContainer}>
        {text1 && <Text style={styles.text1}>{text1}</Text>}
        {text2 && <Text style={styles.text2}>{text2}</Text>}
      </View>
    </View>
  );
};

export const toastConfig: ToastConfigType = {
  success: ({ text1, text2 }) => <SuccessToast text1={text1} text2={text2} />,
  error: ({ text1, text2 }) => <ErrorToastComponent text1={text1} text2={text2} />,
  info: ({ text1, text2 }) => <InfoToastComponent text1={text1} text2={text2} />,
  warning: ({ text1, text2 }) => <WarningToastComponent text1={text1} text2={text2} />,
};

const styles = StyleSheet.create({
  toastContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    marginHorizontal: 16,
    minHeight: 56,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  successToast: {
    backgroundColor: '#22c55e',
  },
  errorToast: {
    backgroundColor: '#ef4444',
  },
  infoToast: {
    backgroundColor: '#3b82f6',
  },
  warningToast: {
    backgroundColor: '#f97316',
  },
  textContainer: {
    flex: 1,
    marginLeft: 12,
  },
  text1: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  text2: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 13,
    marginTop: 2,
  },
});
