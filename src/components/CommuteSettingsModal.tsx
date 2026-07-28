import { View, Text, Pressable, Modal, StyleSheet, TextInput } from 'react-native';
import { useState } from 'react';
import { CommuteSettings } from '../hooks/useCommuteSettings';
import { BART_STATIONS } from '../data/bartStations';

interface CommuteSettingsModalProps {
  visible: boolean;
  onClose: () => void;
  settings: CommuteSettings;
  onSave: (partial: Partial<CommuteSettings>) => void;
}

export function CommuteSettingsModal({ visible, onClose, settings, onSave }: CommuteSettingsModalProps) {
  const [homeStation, setHomeStation] = useState(settings.homeStation);
  const [workStation, setWorkStation] = useState(settings.workStation);
  const [walkMinutes, setWalkMinutes] = useState(String(settings.walkMinutes));
  const [pickingField, setPickingField] = useState<'home' | 'work' | null>(null);

  const handleSave = () => {
    onSave({
      homeStation,
      workStation,
      walkMinutes: Math.max(0, parseInt(walkMinutes) || 0),
    });
    onClose();
  };

  const stationName = (abbr: string) =>
    BART_STATIONS.find((s) => s.abbr === abbr)?.name || abbr;

  if (pickingField) {
    return (
      <Modal visible={visible} animationType="slide" transparent onRequestClose={() => setPickingField(null)}>
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <View style={styles.header}>
              <Text style={styles.title}>
                {pickingField === 'home' ? 'HOME STATION' : 'WORK STATION'}
              </Text>
              <Pressable onPress={() => setPickingField(null)}>
                <Text style={styles.closeBtn}>←</Text>
              </Pressable>
            </View>
            <View style={styles.stationList}>
              {BART_STATIONS.map((s) => (
                <Pressable
                  key={s.abbr}
                  style={[
                    styles.stationItem,
                    (pickingField === 'home' ? homeStation : workStation) === s.abbr && styles.stationItemActive,
                  ]}
                  onPress={() => {
                    if (pickingField === 'home') setHomeStation(s.abbr);
                    else setWorkStation(s.abbr);
                    setPickingField(null);
                  }}
                >
                  <Text style={styles.stationItemText}>{s.name}</Text>
                  <Text style={styles.stationItemAbbr}>{s.abbr}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        </View>
      </Modal>
    );
  }

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <View style={styles.header}>
            <Text style={styles.title}>COMMUTE SETTINGS</Text>
            <Pressable onPress={onClose}>
              <Text style={styles.closeBtn}>✕</Text>
            </Pressable>
          </View>

          <Text style={styles.subtitle}>
            Configure your commute pair for one-tap station switching.
          </Text>

          <Pressable style={styles.fieldRow} onPress={() => setPickingField('home')}>
            <Text style={styles.fieldLabel}>HOME STATION</Text>
            <Text style={styles.fieldValue}>{stationName(homeStation)}</Text>
          </Pressable>

          <Pressable style={styles.fieldRow} onPress={() => setPickingField('work')}>
            <Text style={styles.fieldLabel}>WORK STATION</Text>
            <Text style={styles.fieldValue}>{stationName(workStation)}</Text>
          </Pressable>

          <View style={styles.fieldRow}>
            <Text style={styles.fieldLabel}>WALK TO STATION (min)</Text>
            <TextInput
              style={styles.input}
              value={walkMinutes}
              onChangeText={setWalkMinutes}
              keyboardType="numeric"
              maxLength={3}
              placeholderTextColor="rgba(255,255,255,0.3)"
            />
          </View>

          <Pressable style={styles.saveBtn} onPress={handleSave}>
            <Text style={styles.saveBtnText}>SAVE</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(3, 7, 18, 0.9)',
    justifyContent: 'flex-end',
  },
  modal: {
    backgroundColor: '#0A1628',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(0, 240, 255, 0.15)',
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 40,
    maxHeight: '80%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    color: '#00F0FF',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 2,
  },
  closeBtn: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 18,
    padding: 4,
  },
  subtitle: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 11,
    lineHeight: 16,
    marginBottom: 20,
  },
  fieldRow: {
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  fieldLabel: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 9,
    letterSpacing: 1.5,
    fontWeight: '600',
    marginBottom: 6,
  },
  fieldValue: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 14,
    fontWeight: '500',
  },
  input: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 14,
    fontWeight: '500',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 240, 255, 0.3)',
    paddingVertical: 4,
    width: 60,
  },
  saveBtn: {
    marginTop: 24,
    alignSelf: 'center',
    borderWidth: 1,
    borderColor: '#00F0FF',
    backgroundColor: 'rgba(0, 240, 255, 0.1)',
    paddingHorizontal: 32,
    paddingVertical: 10,
    borderRadius: 4,
  },
  saveBtnText: {
    color: '#00F0FF',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2,
  },
  stationList: {
    marginTop: 8,
  },
  stationItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.06)',
  },
  stationItemActive: {
    backgroundColor: 'rgba(0, 240, 255, 0.08)',
  },
  stationItemText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
  },
  stationItemAbbr: {
    color: 'rgba(0, 240, 255, 0.5)',
    fontSize: 10,
    letterSpacing: 1,
  },
});
