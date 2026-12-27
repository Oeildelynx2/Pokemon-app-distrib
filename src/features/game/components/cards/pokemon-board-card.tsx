import { AttackCost, EnergyList, EnergySymbol } from '@/features/game/components/cards/energy-symbols';
import { Image, Pressable, Text, View } from 'react-native';

import { getPokemonMaxHp } from '@/features/game/rules';
import type { PokemonInPlay } from '@/features/game/types';
import {
  formatAttackCost,
  formatEnergies,
  getStageName,
  getTypeIcon,
} from '@/features/game/utils/card-labels';
import { sharedStyles } from '@/features/game/styles/shared-styles';
import { getTypeCardColors } from './card-colors';
import { useCardSkin } from '@/features/shop/skins-context';
import { SKIN_BOARD_LAYOUTS, type Zone } from '@/features/shop/skin-layouts';
import { styles } from './pokemon-board-card.styles';

type PokemonBoardCardProps = {
  pokemon: PokemonInPlay;
  onToolPress?: () => void;
};

/** Petite image de l'Outil attaché (le dessin de la version or si le joueur l'a débloquée). */
function ToolThumbnail({ pokemon, onPress }: { pokemon: PokemonInPlay; onPress?: () => void }) {
  const tool = pokemon.attachedTool;
  const goldSkin = useCardSkin(tool?.id ?? '', pokemon.owner);
  if (!tool) return null;
  // version or : le milieu de la carte (le dessin), sinon la carte entière
  const image = goldSkin ? (goldSkin.frameImage ?? goldSkin.image) : tool.artwork;
  return (
    <Pressable
      style={styles.attachedToolThumbnail}
      onPress={(event) => {
        event.stopPropagation();
        onPress?.();
      }}
    >
      {image ? (
        <Image source={image as never} style={styles.attachedToolThumbnailImage} resizeMode="cover" />
      ) : (
        <Text style={styles.attachedToolThumbnailFallback}>🛠</Text>
      )}
    </Pressable>
  );
}

export function PokemonBoardCard({ pokemon, onToolPress }: PokemonBoardCardProps) {
  const effectiveMaxHp = getPokemonMaxHp(pokemon);
  const hpPercent = Math.max(
    0,
    Math.min(100, (pokemon.currentHp / effectiveMaxHp) * 100)
  );
  const hpWidth = `${hpPercent}%` as `${number}%`;
  const colors = getTypeCardColors(pokemon.card.type);
  const statusIcons = [
    pokemon.poisoned ? '☠️' : '',
    pokemon.burned ? '🔥' : '',
    pokemon.paralyzed ? '⚡' : '',
    pokemon.confused ? '🌀' : '',
    pokemon.asleep ? '😴' : '',
  ]
    .filter(Boolean)
    .join(' ');

  // Carte spéciale (full art) : l'image entière, avec les infos de la partie par-dessus
  const skin = useCardSkin(pokemon.card.id, pokemon.owner);
  const layout = skin ? SKIN_BOARD_LAYOUTS[skin.id] : undefined;
  if (skin && layout) {
    const zone = ([left, top, width, height]: Zone) => ({
      position: 'absolute' as const,
      left: `${left}%` as `${number}%`,
      top: `${top}%` as `${number}%`,
      width: `${width}%` as `${number}%`,
      height: `${height}%` as `${number}%`,
    });
    return (
      <View style={skinStyles.card}>
        <Image source={skin.image as never} style={skinStyles.image} resizeMode="stretch" />

        {/* Barre de PV, à la place des PV imprimés */}
        <View style={[zone(layout.hp), skinStyles.hpBar]}>
          <View style={[skinStyles.hpFill, { width: hpWidth }]} />
          <Text style={skinStyles.hpText} numberOfLines={1}>
            {pokemon.currentHp}/{effectiveMaxHp}
          </Text>
        </View>

        {/* Énergies attachées : premier bandeau noir.
            Chaque Énergie est entourée (blanc sur fond noir, noir sur fond clair) pour bien la voir. */}
        <View style={[zone(layout.energies), skinStyles.energyRow]}>
          {pokemon.energies.map((type, index) => (
            <View
              key={index}
              style={[skinStyles.energyRing, { borderColor: layout.darkText ? '#000000' : '#FFFFFF' }]}
            >
              <Text style={skinStyles.energyIcon}>
                <EnergySymbol type={type} />
              </Text>
            </View>
          ))}
        </View>

        {/* Statuts (+ attaque faite, Invocation) : deuxième bandeau noir */}
        <View style={[zone(layout.statuses), skinStyles.band]}>
          <Text style={[skinStyles.bandText, layout.darkText && { color: '#222222' }]} numberOfLines={2}>
            {pokemon.isInvocation ? '✨ ' : ''}
            {statusIcons}
            {pokemon.hasAttacked ? (
              <Text style={[skinStyles.attacked, layout.darkText && { color: '#B00000' }]}>{statusIcons ? '  ' : ''}✓ Attaque faite</Text>
            ) : null}
          </Text>
        </View>

        {pokemon.attachedTool && (
          <ToolThumbnail pokemon={pokemon} onPress={onToolPress} />
        )}
      </View>
    );
  }

  return (
    <View
      style={[
        sharedStyles.miniPokemonCard,
        {
          backgroundColor: colors.card,
          borderColor: pokemon.card.variant === 'gx' ? '#C0C0C0' : colors.border,
        },
      ]}
    >
      {pokemon.attachedTool && (
        <ToolThumbnail pokemon={pokemon} onPress={onToolPress} />
      )}

      <View style={[sharedStyles.miniCardHeader, { backgroundColor: colors.header }]}>
        <View style={sharedStyles.miniCardHeaderLeft}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={sharedStyles.miniCardStageBadge}>
              {getStageName(pokemon.card.stage)}
            </Text>
            {/* Petit symbole pour repérer les Invocations */}
            {pokemon.isInvocation && (
              <Text
                style={sharedStyles.miniCardInvocationBadge}
                accessibilityLabel="Invocation"
              >
                ✨
              </Text>
            )}
          </View>
          <View style={sharedStyles.miniCardNameRow}>
            <Text style={sharedStyles.miniCardName} numberOfLines={1}>
              {pokemon.card.variant === 'gx'
                ? pokemon.card.name.replace(/\s*-?\s*gx$/i, '')
                : pokemon.card.name}
            </Text>
            {pokemon.card.variant === 'gx' && (
              <Text style={sharedStyles.gxNameText}> GX</Text>
            )}
          </View>
        </View>

        <View style={sharedStyles.headerHpBar}>
          <View style={[sharedStyles.headerHpBarFill, { width: hpWidth }]} />
          <Text style={sharedStyles.headerHpText}>
            {pokemon.currentHp}/{effectiveMaxHp} PV
          </Text>
        </View>
      </View>

      <View style={sharedStyles.miniCardArtwork}>
        {pokemon.card.artwork ? (
          <Image
            source={pokemon.card.artwork}
            style={sharedStyles.miniCardArtworkImage}
            resizeMode="cover"
          />
        ) : (
          <>
            <Text style={sharedStyles.miniCardTypeIcon}>
              {getTypeIcon(pokemon.card.type)}
            </Text>
            <Text style={sharedStyles.miniCardArtworkName}>{pokemon.card.name}</Text>
          </>
        )}
      </View>

      <View style={[sharedStyles.miniCardAttacks, { backgroundColor: colors.attackBg }]}>
        <Text style={sharedStyles.attackTypeWatermark}>
          {getTypeIcon(pokemon.card.type)}
        </Text>

        {pokemon.card.talent && (
          <View style={sharedStyles.miniAttackBlock}>
            <View style={sharedStyles.miniAttackRow}>
              <Text style={[sharedStyles.miniAttackName, { color: '#d71920' }]}>
                Talent : {pokemon.card.talent.name}
              </Text>
            </View>
            <Text style={sharedStyles.miniAttackEffect}>
              {pokemon.card.talent.description}
            </Text>
          </View>
        )}

        {pokemon.card.attacks.map((attack, index) => (
          <View key={`${attack.name}-${index}`} style={sharedStyles.miniAttackBlock}>
            <View style={sharedStyles.miniAttackRow}>
              <Text style={sharedStyles.miniAttackName} numberOfLines={1}>
                <AttackCost attack={attack} /> {attack.name}
              </Text>
              <Text style={sharedStyles.miniAttackDamage}>{attack.damage}</Text>
            </View>
            {attack.effectText && (
              <Text style={sharedStyles.miniAttackEffect}>{attack.effectText}</Text>
            )}
          </View>
        ))}
      </View>

      <View style={sharedStyles.miniCardBottom}>
        <Text style={sharedStyles.miniCardEnergy}>
          Énergies : <EnergyList energies={pokemon.energies} empty="—" />
        </Text>
        <Text style={sharedStyles.miniCardRetreat}>
          Retraite : <EnergySymbol type="incolore" />{pokemon.card.retreatCost}
        </Text>
      </View>

      {statusIcons.length > 0 && (
        <Text style={styles.miniCardStatuses}>{statusIcons}</Text>
      )}
      {pokemon.hasAttacked && (
        <Text style={styles.miniCardAttacked}>✓ Attaque faite</Text>
      )}
    </View>
  );
}

// Tailles de la carte spéciale sur le plateau (à modifier ici)
const ENERGY_SIZE = 11;
const skinStyles = {
  card: {
    width: '100%' as const,
    height: '100%' as const,
    borderRadius: 14,
    overflow: 'hidden' as const,
    position: 'relative' as const,
  },
  image: { width: '100%' as const, height: '100%' as const },
  hpBar: {
    backgroundColor: '#555555',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#FFFFFF',
    overflow: 'hidden' as const,
    justifyContent: 'center' as const,
  },
  hpFill: { position: 'absolute' as const, left: 0, top: 0, bottom: 0, backgroundColor: '#39A845' },
  hpText: {
    color: '#FFFFFF',
    fontSize: 8,
    fontWeight: 'bold' as const,
    textAlign: 'center' as const,
    textShadowColor: '#000000',
    textShadowRadius: 2,
  },
  band: { justifyContent: 'center' as const, alignItems: 'center' as const },
  energyRow: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
    gap: 2,
  },
  // contour autour de chaque Énergie
  energyRing: {
    width: ENERGY_SIZE,
    height: ENERGY_SIZE,
    borderRadius: ENERGY_SIZE / 2,
    borderWidth: 1,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  energyIcon: { fontSize: ENERGY_SIZE - 3, lineHeight: ENERGY_SIZE - 2, textAlign: 'center' as const },
  bandText: { color: '#FFFFFF', fontSize: 7, fontWeight: 'bold' as const, textAlign: 'center' as const },
  attacked: { color: '#FF8A8A', fontSize: 6, fontWeight: 'bold' as const },
};
