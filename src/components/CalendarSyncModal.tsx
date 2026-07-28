import { View, Text, Pressable, Modal, StyleSheet } from 'react-native';
import { useEffect } from 'react';
import { CalendarConnectionState } from '../types/calendar';
import { useGoogleAuth, handleGoogleAuthResponse, isGoogleDevMode } from '../services/googleCalendar';
import { getOutlookAuthRequest, exchangeOutlookCode, isOutlookDevMode } from '../services/outlookCalendar';

interface CalendarSyncModalProps {
  visible: boolean;
  onClose: () => void;
  connectionState: CalendarConnectionState;
  onGoogleConnected: () => void;
  onOutlookConnected: () => void;
  onDisconnectGoogle: () => void;
  onDisconnectOutlook: () => void;
}

export function CalendarSyncModal({
  visible,
  onClose,
  connectionState,
  onGoogleConnected,
  onOutlookConnected,
  onDisconnectGoogle,
  onDisconnectOutlook,
}: CalendarSyncModalProps) {
  const googleAuth = useGoogleAuth();
  const googleDev = isGoogleDevMode();
  const outlookDev = isOutlookDevMode();

  useEffect(() => {
    if (googleAuth.response && !googleAuth.isDevMode) {
      console.log('[JARVIS] Google auth response:', JSON.stringify(googleAuth.response, null, 2));
      handleGoogleAuthResponse(googleAuth.response).then((tokens) => {
        console.log('[JARVIS] Google tokens saved:', !!tokens);
        if (tokens) onGoogleConnected();
      });
    }
  }, [googleAuth.response, googleAuth.isDevMode, onGoogleConnected]);

  const handleGooglePress = () => {
    if (googleDev) {
      onGoogleConnected();
    } else if (googleAuth.promptAsync) {
      googleAuth.promptAsync();
    }
  };

  const handleOutlookPress = async () => {
    if (outlookDev) {
      onOutlookConnected();
      return;
    }

    const { request, discovery, redirectUri } = getOutlookAuthRequest();
    await request.makeAuthUrlAsync(discovery);
    const result = await request.promptAsync(discovery);

    if (result.type === 'success' && result.params.code) {
      const tokens = await exchangeOutlookCode(
        result.params.code,
        redirectUri,
        request.codeVerifier || ''
      );
      if (tokens) onOutlookConnected();
    }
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
            <Text style={styles.title}>CALENDAR SYNC</Text>
            <Pressable onPress={onClose}>
              <Text style={styles.closeBtn}>✕</Text>
            </Pressable>
          </View>

          <Text style={styles.subtitle}>
            Connect accounts to merge calendar feeds into the HUD timeline.
          </Text>

          {(googleDev || outlookDev) && (
            <View style={styles.devBanner}>
              <Text style={styles.devBannerText}>
                ⚡ DEV MODE — Using mock calendar data (no OAuth client IDs configured)
              </Text>
            </View>
          )}

          {/* Google */}
          <View style={styles.accountRow}>
            <View style={styles.accountInfo}>
              <View style={[styles.providerDot, { backgroundColor: '#4285F4' }]} />
              <View>
                <Text style={styles.providerName}>Google Calendar</Text>
                {googleDev && <Text style={styles.devTag}>MOCK DATA</Text>}
              </View>
            </View>
            {connectionState.google.connected ? (
              <View style={styles.connectedRow}>
                <Text style={styles.syncedBadge}>
                  {googleDev ? 'DEV' : 'SYNCED'}
                </Text>
                <Pressable onPress={onDisconnectGoogle} style={styles.disconnectBtn}>
                  <Text style={styles.disconnectText}>DISCONNECT</Text>
                </Pressable>
              </View>
            ) : (
              <Pressable onPress={handleGooglePress} style={styles.connectBtn}>
                <Text style={styles.connectText}>
                  {googleDev ? 'USE MOCK' : 'SIGN IN'}
                </Text>
              </Pressable>
            )}
          </View>

          {/* Outlook */}
          <View style={styles.accountRow}>
            <View style={styles.accountInfo}>
              <View style={[styles.providerDot, { backgroundColor: '#0078D4' }]} />
              <View>
                <Text style={styles.providerName}>Microsoft Outlook</Text>
                {outlookDev && <Text style={styles.devTag}>MOCK DATA</Text>}
              </View>
            </View>
            {connectionState.outlook.connected ? (
              <View style={styles.connectedRow}>
                <Text style={styles.syncedBadge}>
                  {outlookDev ? 'DEV' : 'SYNCED'}
                </Text>
                <Pressable onPress={onDisconnectOutlook} style={styles.disconnectBtn}>
                  <Text style={styles.disconnectText}>DISCONNECT</Text>
                </Pressable>
              </View>
            ) : (
              <Pressable onPress={handleOutlookPress} style={styles.connectBtn}>
                <Text style={styles.connectText}>
                  {outlookDev ? 'USE MOCK' : 'SIGN IN'}
                </Text>
              </Pressable>
            )}
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Events are fetched read-only. Tokens stored in secure enclave.
            </Text>
          </View>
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
    marginBottom: 16,
  },
  devBanner: {
    backgroundColor: 'rgba(255, 184, 0, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 184, 0, 0.3)',
    borderRadius: 4,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 16,
  },
  devBannerText: {
    color: '#FFB800',
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  accountInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  providerDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 10,
  },
  providerName: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
    fontWeight: '500',
  },
  devTag: {
    color: '#FFB800',
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 1,
    marginTop: 2,
  },
  connectedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  syncedBadge: {
    color: '#34D399',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
  },
  disconnectBtn: {
    borderWidth: 1,
    borderColor: 'rgba(255, 59, 48, 0.4)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 2,
  },
  disconnectText: {
    color: '#FF3B30',
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 1,
  },
  connectBtn: {
    borderWidth: 1,
    borderColor: 'rgba(0, 240, 255, 0.4)',
    backgroundColor: 'rgba(0, 240, 255, 0.08)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 2,
  },
  connectText: {
    color: '#00F0FF',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  footer: {
    marginTop: 20,
    alignItems: 'center',
  },
  footerText: {
    color: 'rgba(255,255,255,0.25)',
    fontSize: 9,
    letterSpacing: 0.5,
  },
});
