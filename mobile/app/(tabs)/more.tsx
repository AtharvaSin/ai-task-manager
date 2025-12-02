import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Calendar, BookOpen, BarChart3, Settings, RefreshCw, ChevronRight, Sparkles } from 'lucide-react-native';
import { useTheme } from '../../src/theme';
import { ScreenHeader } from '../../src/components/ui/ScreenHeader';
import { Card } from '../../src/components/ui/Card';

interface MenuItemProps {
  icon: React.ReactNode;
  title: string;
  onPress: () => void;
  hasAiBadge?: boolean;
}

const MenuItem: React.FC<MenuItemProps> = ({ icon, title, onPress, hasAiBadge }) => {
  const { colors } = useTheme();

  return (
    <TouchableOpacity
      style={[styles.menuItem, { borderBottomColor: colors.border }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.menuItemLeft}>
        {icon}
        <Text style={[styles.menuItemText, { color: colors.foreground }]}>{title}</Text>
        {hasAiBadge && (
          <View style={[styles.aiBadge, { backgroundColor: colors.accent }]}>
            <Sparkles size={10} color="#fff" />
          </View>
        )}
      </View>
      <ChevronRight size={20} color={colors.mutedForeground} />
    </TouchableOpacity>
  );
};

export default function MoreScreen() {
  const { colors, spacing } = useTheme();
  const router = useRouter();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <ScreenHeader title="More" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Card style={styles.menuCard}>
          <MenuItem
            icon={<Calendar size={22} color={colors.foreground} />}
            title="Calendar"
            onPress={() => console.log('Calendar')}
          />
          <MenuItem
            icon={<BookOpen size={22} color={colors.foreground} />}
            title="Journal"
            onPress={() => console.log('Journal')}
          />
          <MenuItem
            icon={<BarChart3 size={22} color={colors.foreground} />}
            title="Insights"
            onPress={() => console.log('Insights')}
            hasAiBadge
          />
        </Card>

        <Card style={styles.menuCard}>
          <MenuItem
            icon={<Settings size={22} color={colors.foreground} />}
            title="Settings"
            onPress={() => console.log('Settings')}
          />
        </Card>

        <Card style={styles.syncCard}>
          <View style={styles.syncHeader}>
            <Text style={[styles.syncTitle, { color: colors.foreground }]}>
              Google Account
            </Text>
          </View>
          <View style={styles.syncInfo}>
            <View style={[styles.syncStatus, { backgroundColor: colors.priorityLow + '20' }]}>
              <View style={[styles.syncDot, { backgroundColor: colors.priorityLow }]} />
              <Text style={[styles.syncText, { color: colors.foreground }]}>
                Connected: alex@gmail.com
              </Text>
            </View>
            <Text style={[styles.syncLastUpdate, { color: colors.mutedForeground }]}>
              Last sync: 2 minutes ago
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.syncButton, { borderColor: colors.primary }]}
            activeOpacity={0.7}
          >
            <RefreshCw size={16} color={colors.primary} />
            <Text style={[styles.syncButtonText, { color: colors.primary }]}>
              Sync Now
            </Text>
          </TouchableOpacity>
        </Card>

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.mutedForeground }]}>
            AI Task Manager v1.0.0
          </Text>
          <Text style={[styles.footerSubtext, { color: colors.mutedForeground }]}>
            Made with love
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  menuCard: {
    marginBottom: 16,
    padding: 0,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuItemText: {
    fontSize: 16,
    marginLeft: 12,
  },
  aiBadge: {
    marginLeft: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  syncCard: {
    marginBottom: 16,
    padding: 16,
  },
  syncHeader: {
    marginBottom: 12,
  },
  syncTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  syncInfo: {
    marginBottom: 16,
  },
  syncStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  syncDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  syncText: {
    fontSize: 14,
  },
  syncLastUpdate: {
    fontSize: 13,
  },
  syncButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1.5,
  },
  syncButtonText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  footerText: {
    fontSize: 14,
    fontWeight: '500',
  },
  footerSubtext: {
    fontSize: 12,
    marginTop: 4,
  },
});
