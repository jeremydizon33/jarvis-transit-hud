import { useState } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { HudHeader } from './src/components/HudHeader';
import { ArcReactor } from './src/components/ArcReactor';
import { TimelineFeed } from './src/components/TimelineFeed';
import { ActionDock } from './src/components/ActionDock';
import { AdvisoryBanner } from './src/components/AdvisoryBanner';
import { OfflineBanner } from './src/components/OfflineBanner';
import { CalendarSyncModal } from './src/components/CalendarSyncModal';
import { StationPicker } from './src/components/StationPicker';
import { CommuteSettingsModal } from './src/components/CommuteSettingsModal';
import { useTransitMode } from './src/hooks/useTransitMode';
import { useBartData } from './src/hooks/useBartData';
import { useCalendarData } from './src/hooks/useCalendarData';
import { useCommuteSettings } from './src/hooks/useCommuteSettings';

export default function App() {
  const [syncModalVisible, setSyncModalVisible] = useState(false);
  const [stationPickerVisible, setStationPickerVisible] = useState(false);
  const [commuteSettingsVisible, setCommuteSettingsVisible] = useState(false);

  const commute = useCommuteSettings();
  const station = commute.activeStation;

  const calendar = useCalendarData();
  const { isTransitActive, toggle, filteredTimeline, nextTarget } = useTransitMode(
    calendar.calendarItems.length > 0 ? calendar.calendarItems : undefined
  );
  const bart = useBartData(station, isTransitActive);

  const arcMinutes = (() => {
    if (isTransitActive && bart.etd && bart.etd.departures.length > 0) {
      const first = bart.etd.departures[0];
      if (typeof first.minutes === 'number') return first.minutes;
      return 0;
    }
    return nextTarget.minutesRemaining;
  })();

  const arcLabel = (() => {
    if (isTransitActive && bart.etd && bart.etd.departures.length > 0) {
      return `BART → ${bart.etd.departures[0].destination}`;
    }
    return nextTarget.label;
  })();

  const leaveByStr = (() => {
    if (!isTransitActive || !bart.etd || bart.etd.departures.length === 0) return null;
    const first = bart.etd.departures[0];
    if (typeof first.minutes !== 'number') return null;
    const leaveInMinutes = first.minutes - commute.settings.walkMinutes;
    if (leaveInMinutes <= 0) return 'NOW';
    const now = new Date();
    const leaveAt = new Date(now.getTime() + leaveInMinutes * 60_000);
    return `${String(leaveAt.getHours()).padStart(2, '0')}:${String(leaveAt.getMinutes()).padStart(2, '0')}`;
  })();

  return (
    <View style={styles.root}>
      <StatusBar style="light" />

      <HudHeader
        isTransitActive={isTransitActive}
        onToggle={toggle}
        connectionState={calendar.connectionState}
        stationAbbr={station}
        onStationPress={() => setStationPickerVisible(true)}
        direction={commute.direction}
        onDirectionToggle={commute.toggleDirection}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <ArcReactor
          minutesRemaining={arcMinutes}
          label={arcLabel}
          timeStr={nextTarget.timeStr}
          isTransitActive={isTransitActive}
          leaveBy={leaveByStr}
        />

        {bart.error && <OfflineBanner message={bart.error} />}
        {calendar.syncError && <OfflineBanner message={calendar.syncError} />}
        {isTransitActive && <AdvisoryBanner advisories={bart.advisories} />}

        <TimelineFeed
          items={filteredTimeline}
          liveDepartures={bart.etd?.departures}
          isRefreshing={bart.isRefreshing}
          isTransitActive={isTransitActive}
          validDestinations={commute.validDestinations}
        />
      </ScrollView>

      <ActionDock
        onRefresh={bart.refresh}
        onCalendarSync={() => setSyncModalVisible(true)}
        onSettings={() => setCommuteSettingsVisible(true)}
      />

      <CalendarSyncModal
        visible={syncModalVisible}
        onClose={() => setSyncModalVisible(false)}
        connectionState={calendar.connectionState}
        onGoogleConnected={calendar.onGoogleConnected}
        onOutlookConnected={calendar.onOutlookConnected}
        onDisconnectGoogle={calendar.disconnectGoogle}
        onDisconnectOutlook={calendar.disconnectOutlook}
      />

      <StationPicker
        visible={stationPickerVisible}
        onClose={() => setStationPickerVisible(false)}
        currentStation={station}
        onSelect={(s) => {
          if (commute.direction === 'toWork') {
            commute.updateSettings({ homeStation: s });
          } else {
            commute.updateSettings({ workStation: s });
          }
        }}
      />

      <CommuteSettingsModal
        visible={commuteSettingsVisible}
        onClose={() => setCommuteSettingsVisible(false)}
        settings={commute.settings}
        onSave={commute.updateSettings}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#030712',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 120,
  },
});
