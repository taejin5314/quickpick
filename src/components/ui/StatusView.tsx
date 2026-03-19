import React, { ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { colors } from '../../constants/colors';
import { serifFont } from '../../constants/typography';

interface StatusViewProps {
  /** Feather icon name, or 'loading' to show an ActivityIndicator */
  icon: React.ComponentProps<typeof Feather>['name'] | 'loading';
  iconColor?: string;
  title?: string;
  body?: string;
  actionLabel?: string;
  onAction?: () => void;
  children?: ReactNode;
}

export function StatusView({
  icon,
  iconColor = colors.forest,
  title,
  body,
  actionLabel,
  onAction,
  children,
}: StatusViewProps) {
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.center}>
        {icon === 'loading' ? (
          <ActivityIndicator size="large" color={iconColor} />
        ) : (
          <View style={styles.iconBox}>
            <Feather name={icon} size={26} color={iconColor} />
          </View>
        )}

        {title && (
          <Text style={[styles.title, { fontFamily: serifFont }]}>{title}</Text>
        )}

        {body && <Text style={styles.body}>{body}</Text>}

        {children}

        {actionLabel && onAction && (
          <TouchableOpacity style={styles.btn} onPress={onAction} activeOpacity={0.9}>
            <Text style={styles.btnText}>{actionLabel}</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.paper },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 36,
    paddingBottom: 80,
  },
  iconBox: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: colors.forestLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 22,
    color: colors.ink,
    marginBottom: 10,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  body: {
    fontSize: 14,
    color: colors.inkMuted,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  btn: {
    backgroundColor: colors.forest,
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 14,
  },
  btnText: { color: colors.white, fontSize: 14, fontWeight: '600' },
});
