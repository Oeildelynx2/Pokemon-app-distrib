import { useEffect, useState } from 'react';
import { Modal, Platform, Pressable, Text, View } from 'react-native';

import { COLORS, FONTS } from '@/features/ui/theme';

import { compactBox, useCompactPanels } from '../compact-panels';

// =====================================================================
// BOUTON « INSTALLER L'APPLI » (site web seulement)
// - Android / PC (Chrome, Edge) : ouvre directement la fenêtre d'installation.
// - iPhone / iPad : Apple ne le permet pas, on explique comment faire avec Safari.
// - Déjà installée (ouverte comme une appli) : le bouton n'apparaît pas.
// =====================================================================

type InstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

// L'événement arrive parfois avant l'affichage de l'accueil : on le garde ici.
let savedPrompt: InstallPromptEvent | null = null;
const listeners = new Set<() => void>();
if (Platform.OS === 'web' && typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    savedPrompt = event as InstallPromptEvent;
    listeners.forEach((listener) => listener());
  });
  window.addEventListener('appinstalled', () => {
    savedPrompt = null;
    listeners.forEach((listener) => listener());
  });
}

function isInstalled() {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function isAppleMobile() {
  if (typeof navigator === 'undefined') return false;
  const agent = navigator.userAgent;
  // Les iPad récents se présentent comme un Mac avec écran tactile
  return /iPhone|iPad|iPod/.test(agent) || (/Macintosh/.test(agent) && navigator.maxTouchPoints > 1);
}

export function InstallAppButton() {
  const [, refresh] = useState(0);
  const [helpOpen, setHelpOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const compact = useCompactPanels();

  useEffect(() => {
    setMounted(true);
    const listener = () => refresh((value: number) => value + 1);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  if (Platform.OS !== 'web' || !mounted || isInstalled()) return null;

  const apple = isAppleMobile();
  // Ni iPhone, ni navigateur qui propose l'installation (ex : Firefox) : on n'affiche rien.
  if (!apple && !savedPrompt) return null;

  async function install() {
    if (apple) {
      setHelpOpen(true);
      return;
    }
    if (!savedPrompt) return;
    await savedPrompt.prompt();
    await savedPrompt.userChoice.catch(() => null);
    savedPrompt = null;
    refresh((value: number) => value + 1);
  }

  return (
    <>
      <Pressable
        style={({ pressed }: { pressed: boolean }) => [styles.box, compact && compactBox, pressed && styles.pressed]}
        onPress={install}
        accessibilityRole="button"
      >
        <View style={styles.row}>
          <Text style={styles.icon}>📲</Text>
          <Text style={styles.title}>Installer l'appli</Text>
        </View>
        {!compact && <Text style={styles.text}>Le jeu sur ton écran d'accueil</Text>}
      </Pressable>

      <Modal transparent animationType="fade" visible={helpOpen} onRequestClose={() => setHelpOpen(false)}>
        <View style={styles.backdrop}>
          <View style={styles.dialog}>
            <Text style={styles.dialogTitle}>Installer sur iPhone / iPad</Text>
            <Text style={styles.step}>1. Ouvre ce site avec Safari.</Text>
            <Text style={styles.step}>
              2. Appuie sur le bouton Partager (le carré avec une flèche vers le haut ⬆️), en bas sur iPhone
              ou en haut sur iPad.
            </Text>
            <Text style={styles.step}>3. Choisis « Sur l'écran d'accueil ».</Text>
            <Text style={styles.step}>4. Appuie sur « Ajouter ».</Text>
            <Text style={styles.note}>L'icône du jeu apparaît sur ton écran d'accueil, comme une appli.</Text>
            <Pressable onPress={() => setHelpOpen(false)} style={styles.button} accessibilityRole="button">
              <Text style={styles.buttonText}>OK</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = {
  box: {
    minWidth: 240,
    maxWidth: 360,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.yellow,
    gap: 4,
  },
  pressed: { opacity: 0.8 },
  row: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 8 },
  icon: { fontSize: 18 },
  title: { color: COLORS.yellow, fontFamily: FONTS.button, fontSize: 16 },
  text: { color: COLORS.textMuted, fontSize: 14 },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    padding: 20,
  },
  dialog: {
    maxWidth: 420,
    padding: 22,
    gap: 10,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.yellow,
  },
  dialogTitle: { color: COLORS.yellow, fontFamily: FONTS.title, fontSize: 26, textAlign: 'center' as const },
  step: { color: COLORS.text, fontSize: 16 },
  note: { color: COLORS.textMuted, fontSize: 14, textAlign: 'center' as const },
  button: {
    marginTop: 6,
    alignSelf: 'center' as const,
    backgroundColor: COLORS.red,
    paddingVertical: 10,
    paddingHorizontal: 30,
    borderRadius: 12,
  },
  buttonText: { color: 'white', fontFamily: FONTS.button, fontSize: 16 },
};
