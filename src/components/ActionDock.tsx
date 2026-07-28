import { useState } from 'react';
import { View, Text, Pressable, StyleSheet, Animated } from 'react-native';
import { useAlwaysOnTop } from '../hooks/useAlwaysOnTop';

interface ActionDockProps {
  onRefresh?: () => void;
  onCalendarSync?: () => void;
  onSettings?: () => void;
}

export function ActionDock({ onRefresh, onCalendarSync, onSettings }: ActionDockProps) {
  const [open, setOpen] = useState(false);
  const { pinned, toggle: togglePin, available: pinAvailable } = useAlwaysOnTop();

  return (
    <View style={styles.container} pointerEvents="box-none">
      {open && (
        <View style={styles.menu}>
          <Pressable
            style={styles.menuItem}
            onPress={() => { onCalendarSync?.(); setOpen(false); }}
          >
            <Text style={styles.menuIcon}>📅</Text>
            <Text style={styles.menuLabel}>SYNC</Text>
          </Pressable>
          <Pressable
            style={styles.menuItem}
            onPress={() => { onRefresh?.(); setOpen(false); }}
          >
            <Text style={styles.menuIcon}>🔄</Text>
            <Text style={styles.menuLabel}>REFRESH</Text>
          </Pressable>
          <Pressable
            style={styles.menuItem}
            onPress={() => { onSettings?.(); setOpen(false); }}
          >
            <Text style={styles.menuIcon}>⚙️</Text>
            <Text style={styles.menuLabel}>SETTINGS</Text>
          </Pressable>
          {pinAvailable && (
            <Pressable
              style={[styles.menuItem, pinned && styles.menuItemActive]}
              onPress={() => { togglePin(); setOpen(false); }}
            >
              <Text style={styles.menuIcon}>📌</Text>
              <Text style={styles.menuLabel}>{pinned ? 'UNPIN' : 'PIN ON TOP'}</Text>
            </Pressable>
          )}
        </View>
      )}

      <Pressable
        style={[styles.fab, open && styles.fabOpen]}
        onPress={() => setOpen(!open)}
      >
        <Text style={styles.fabIcon}>{open ? '✕' : '⚡'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 32,
    right: 20,
    alignItems: 'flex-end',
  },
  fab: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(10, 22, 40, 0.95)',
    borderWidth: 1,
    borderColor: 'rgba(0, 240, 255, 0.3)',
    shadowColor: '#00F0FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
  },
  fabOpen: {
    backgroundColor: 'rgba(0, 240, 255, 0.15)',
    borderColor: 'rgba(0, 240, 255, 0.5)',
  },
  fabIcon: {
    fontSize: 20,
  },
  menu: {
    marginBottom: 12,
    alignItems: 'flex-end',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(10, 22, 40, 0.95)',
    borderWidth: 1,
    borderColor: 'rgba(0, 240, 255, 0.2)',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginBottom: 8,
  },
  menuIcon: {
    fontSize: 14,
    marginRight: 8,
  },
  menuLabel: {
    fontSize: 10,
    letterSpacing: 2,
    color: 'rgba(0, 240, 255, 0.8)',
    fontWeight: '600',
  },
  menuItemActive: {
    borderColor: 'rgba(0, 240, 255, 0.5)',
    backgroundColor: 'rgba(0, 240, 255, 0.08)',
  },
});
