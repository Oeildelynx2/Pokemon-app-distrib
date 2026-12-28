import { useRouter } from 'expo-router';
import { Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/features/auth/auth-context';

import { AccountBar } from '../components/account-bar';
import { Leaderboard } from '../components/leaderboard';
import { MatchHistoryButton } from '../components/match-history-button';
import { ShopButton } from '../components/shop-button';
import { InstallAppButton } from '../components/install-app-button';
import { CalendarButton, QuestsButton, RankedButton } from '../components/reward-buttons';
import { MessagesPanel } from '../components/messages-panel';
import { OnlinePlayers } from '../components/online-players';
import { CompactPanelsContext } from '../compact-panels';
import { styles } from './home-screen.styles';

const TITLE_MIN_SIZE = 44;
const TITLE_MAX_SIZE = 96;
/** À partir de cette largeur d'écran, la liste des joueurs connectés passe à gauche. */
const SIDE_PLAYERS_MIN_WIDTH = 800;
/** À partir de cette largeur d'écran, le classement passe à droite (sinon : sous les boutons). */
const SIDE_RANKING_MIN_WIDTH = 1000;

// ---------------------------------------------------------------------
// RÉDUCTION AUTOMATIQUE (zoom, petit écran d'ordinateur, tablette)
// L'accueil en grand (panneaux à gauche, classement à droite) a besoin d'environ
// cette place. Si la fenêtre est plus petite (ou zoomée), tout l'accueil est
// réduit d'un coup, pour que les panneaux ne se chevauchent pas et restent visibles.
// ---------------------------------------------------------------------
const DESIGN_WIDTH = 1850;
const DESIGN_HEIGHT = 1000;
/** On ne réduit jamais plus que ça (sinon le texte devient illisible). */
const MIN_SCALE = 0.35;

/** Accueil : le titre du jeu, le bouton Jouer et l'état du compte en haut. */
export default function HomeScreen() {
  const router = useRouter();
  const { player } = useAuth();
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  // Écran assez large pour les panneaux sur les côtés : on réduit tout si la place manque.
  // (Téléphone en portrait : pas de réduction, les panneaux sont les uns sous les autres.)
  // Téléphone en vertical (ou fenêtre étroite et haute) : disposition en deux colonnes, plus bas.
  const portrait = windowWidth < SIDE_PLAYERS_MIN_WIDTH && windowHeight >= windowWidth;
  const scale =
    !portrait
      ? Math.max(MIN_SCALE, Math.min(1, windowWidth / DESIGN_WIDTH, windowHeight / DESIGN_HEIGHT))
      : 1;
  // Taille « virtuelle » de l'accueil avant réduction
  const width = windowWidth / scale;
  const height = windowHeight / scale;
  // Grand écran : joueurs connectés à gauche. Petit écran : sous le titre, au-dessus des boutons.
  const playersOnSide = width >= SIDE_PLAYERS_MIN_WIDTH;
  const rankingOnSide = width >= SIDE_RANKING_MIN_WIDTH;

  // le titre grandit avec l'écran, dans des limites raisonnables
  const titleSize = Math.round(
    Math.min(TITLE_MAX_SIZE, Math.max(TITLE_MIN_SIZE, width * 0.09))
  );

  // « Jouer » et « Jouer en ligne » mènent d'abord au choix de la série de cartes.
  function handlePlay() {
    if (player) {
      router.push({ pathname: '/serie', params: { mode: 'local' } });
    } else {
      // pas connecté : on passe par la connexion, puis on revient au choix de la série
      router.push({ pathname: '/connexion', params: { next: 'serie-local' } });
    }
  }

  function handleDecks() {
    if (player) {
      router.push('/decks');
    } else {
      router.push({ pathname: '/connexion', params: { next: 'decks' } });
    }
  }

  function handlePlayOnline() {
    if (player) {
      router.push('/mode-en-ligne');
    } else {
      router.push({ pathname: '/connexion', params: { next: 'mode-en-ligne' } });
    }
  }

  // Les 4 grands boutons (Jouer, Jouer en ligne, Decks, Didacticiel + Administration)
  function renderButtons(compact: boolean) {
    const play = compact ? [styles.playButton, styles.compactButton] : styles.playButton;
    const online = compact ? [styles.onlineButton, styles.compactButton] : styles.onlineButton;
    const playText = compact ? [styles.playText, styles.compactPlayText] : styles.playText;
    const onlineText = compact ? [styles.onlineText, styles.compactOnlineText] : styles.onlineText;
    return (
      <View style={[styles.buttons, compact && styles.compactButtons]}>
        <Pressable
          style={({ pressed }: { pressed: boolean }) => [play, pressed && styles.playButtonPressed]}
          onPress={handlePlay}
          accessibilityRole="button"
        >
          <Text style={playText}>Jouer</Text>
        </Pressable>

        <Pressable
          style={({ pressed }: { pressed: boolean }) => [online, pressed && styles.onlineButtonPressed]}
          onPress={handlePlayOnline}
          accessibilityRole="button"
        >
          <Text style={onlineText}>Jouer en ligne</Text>
        </Pressable>

        <Pressable
          style={({ pressed }: { pressed: boolean }) => [online, pressed && styles.onlineButtonPressed]}
          onPress={handleDecks}
          accessibilityRole="button"
        >
          <Text style={onlineText}>📚 Decks</Text>
        </Pressable>

        {/* Didacticiel : pas besoin de compte. */}
        <Pressable
          style={({ pressed }: { pressed: boolean }) => [online, pressed && styles.onlineButtonPressed]}
          onPress={() => router.push('/didacticiel')}
          accessibilityRole="button"
        >
          <Text style={onlineText}>🎓 Didacticiel</Text>
        </Pressable>

        {/* Administration : seulement pour les pseudos de ADMIN_PSEUDOS (server/.env) */}
        {player?.isAdmin && (
          <Pressable
            style={({ pressed }: { pressed: boolean }) => [online, pressed && styles.onlineButtonPressed]}
            onPress={() => router.push('/admin')}
            accessibilityRole="button"
          >
            <Text style={onlineText}>🛠️ Administration</Text>
          </Pressable>
        )}
      </View>
    );
  }

  // ---------------------------------------------------------------
  // TÉLÉPHONE EN VERTICAL : deux colonnes.
  // À gauche les panneaux bleus (sans description), à droite le profil,
  // les grands boutons et le classement.
  // ---------------------------------------------------------------
  if (portrait) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.portraitContent}>
          <Text
            style={[styles.title, { fontSize: titleSize, lineHeight: Math.round(titleSize * 1.1) }]}
            accessibilityRole="header"
          >
            Pokemon Version Vincent
          </Text>

          <CompactPanelsContext.Provider value>
            <View style={styles.portraitColumns}>
              <View style={styles.portraitColumn}>
                <OnlinePlayers />
                <MessagesPanel />
                <MatchHistoryButton />
                <ShopButton />
                <CalendarButton />
                <QuestsButton />
                <RankedButton />
                <InstallAppButton />
              </View>

              <View style={styles.portraitColumn}>
                <AccountBar />
                {renderButtons(true)}
                <Leaderboard />
              </View>
            </View>
          </CompactPanelsContext.Provider>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View
        style={
          scale < 1
            ? {
                position: 'absolute',
                top: 0,
                left: 0,
                width,
                height,
                transform: [{ scale }],
                transformOrigin: 'top left',
              }
            : { flex: 1 }
        }
      >
      <AccountBar />

      <View style={styles.content}>
        <Text
          style={[
            styles.title,
            { fontSize: titleSize, lineHeight: Math.round(titleSize * 1.1) },
          ]}
          accessibilityRole="header"
        >
          Pokemon Version Vincent
        </Text>

        {!playersOnSide && <OnlinePlayers />}
        {!playersOnSide && <MessagesPanel />}
        {!playersOnSide && <MatchHistoryButton />}
        {!playersOnSide && <ShopButton />}
        {!playersOnSide && <CalendarButton />}
        {!playersOnSide && <QuestsButton />}
        {!playersOnSide && <RankedButton />}
        {!playersOnSide && <InstallAppButton />}

        {renderButtons(false)}

        {!rankingOnSide && <Leaderboard />}
      </View>

      {/* Joueurs connectés : colonne à gauche, centrée en hauteur */}
      {playersOnSide && (
        <View style={styles.sidePlayers} pointerEvents="box-none">
          {/* défile si la colonne est plus haute que l'écran */}
          <ScrollView
            contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', gap: 12, paddingVertical: 12 }}
            showsVerticalScrollIndicator={false}
          >
            <OnlinePlayers />
            <MessagesPanel />
            <MatchHistoryButton />
            <ShopButton />
            <CalendarButton />
            <QuestsButton />
            <RankedButton />
            <InstallAppButton />
          </ScrollView>
        </View>
      )}

      {/* Classement : colonne à droite, centrée en hauteur */}
      {rankingOnSide && (
        <View style={styles.sideRanking} pointerEvents="box-none">
          <Leaderboard />
        </View>
      )}
      </View>
    </SafeAreaView>
  );
}
