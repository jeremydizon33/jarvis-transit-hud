import { View, Text, Pressable, Modal, ScrollView, StyleSheet } from 'react-native';
import { BART_STATIONS, BartStationOption } from '../data/bartStations';
import { useFavoriteStations } from '../hooks/useFavoriteStations';

interface StationPickerProps {
  visible: boolean;
  onClose: () => void;
  currentStation: string;
  onSelect: (abbr: string) => void;
}

export function StationPicker({ visible, onClose, currentStation, onSelect }: StationPickerProps) {
  const { favorites, toggleFavorite, isFavorite } = useFavoriteStations();

  const favoriteStations = BART_STATIONS.filter((s) => favorites.includes(s.abbr));
  const otherStations = BART_STATIONS.filter((s) => !favorites.includes(s.abbr));

  const renderRow = (station: BartStationOption) => {
    const isActive = station.abbr === currentStation;
    const isFav = isFavorite(station.abbr);

    return (
      <View key={station.abbr} style={[styles.row, isActive && styles.rowActive]}>
        <Pressable
          style={styles.rowContent}
          onPress={() => {
            onSelect(station.abbr);
            onClose();
          }}
        >
          <Text style={[styles.stationName, isActive && styles.stationNameActive]}>
            {station.name}
          </Text>
          <Text style={[styles.stationAbbr, isActive && styles.stationAbbrActive]}>
            {station.abbr}
          </Text>
        </Pressable>
        <Pressable onPress={() => toggleFavorite(station.abbr)} style={styles.starBtn}>
          <Text style={[styles.star, isFav && styles.starActive]}>
            {isFav ? '★' : '☆'}
          </Text>
        </Pressable>
      </View>
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <View style={styles.header}>
            <Text style={styles.title}>SELECT STATION</Text>
            <Pressable onPress={onClose}>
              <Text style={styles.closeBtn}>✕</Text>
            </Pressable>
          </View>

          <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
            {favoriteStations.length > 0 && (
              <>
                <Text style={styles.sectionLabel}>FAVORITES</Text>
                {favoriteStations.map(renderRow)}
                <View style={styles.divider} />
                <Text style={styles.sectionLabel}>ALL STATIONS</Text>
              </>
            )}
            {otherStations.map(renderRow)}
          </ScrollView>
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
    maxHeight: '70%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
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
  list: {
    flex: 1,
  },
  sectionLabel: {
    color: 'rgba(0, 240, 255, 0.5)',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 2,
    marginTop: 8,
    marginBottom: 6,
    paddingHorizontal: 8,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(0, 240, 255, 0.1)',
    marginVertical: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.06)',
  },
  rowActive: {
    backgroundColor: 'rgba(0, 240, 255, 0.08)',
    borderRadius: 4,
  },
  rowContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stationName: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 13,
  },
  stationNameActive: {
    color: '#00F0FF',
    fontWeight: '600',
  },
  stationAbbr: {
    color: 'rgba(255,255,255,0.3)',
    fontSize: 10,
    letterSpacing: 1,
  },
  stationAbbrActive: {
    color: '#00F0FF',
  },
  starBtn: {
    paddingLeft: 12,
    paddingVertical: 4,
  },
  star: {
    fontSize: 18,
    color: 'rgba(255,255,255,0.2)',
  },
  starActive: {
    color: '#FFB800',
  },
});
