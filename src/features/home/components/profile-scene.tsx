import { useState } from 'react';
import { Image, View } from 'react-native';

import { COLORS } from '@/features/ui/theme';

import {
  SCENE_BACKGROUNDS,
  SCENE_POKEMON,
  SCENE_TRAINERS,
  findSceneItem,
  type SceneChoice,
} from '../data/profile-scene';
import { kantoHeight } from '../data/kanto-heights';

// ---------------------------------------------------------------------
// RÉGLAGES DE LA SCÈNE (à modifier ici)
// ---------------------------------------------------------------------
/** Hauteur du dresseur (part de la hauteur de la scène). */
const TRAINER_HEIGHT = 0.92;
/** Position du centre du dresseur (0 = bord gauche, 1 = bord droit). */
const TRAINER_CENTER_X = 0.3;
/** Hauteur du Pokémon quand sa taille est inconnue (part de la hauteur de la scène). */
const POKEMON_HEIGHT = 0.42;
/**
 * Taille réelle du dresseur (en mètres). Les Pokémon sont dessinés à l'échelle du dresseur :
 * Dracaufeu (1,7 m) est à peu près aussi grand que lui, Salamèche (0,6 m) bien plus petit.
 */
const TRAINER_REAL_HEIGHT = 1.6;
/** Limites : les tout petits restent visibles, les géants (Onix, Léviator) ne dépassent pas la scène. */
const POKEMON_MIN_HEIGHT = 0.16;
const POKEMON_MAX_HEIGHT = 1;
/** Largeur maximale du Pokémon (part de la largeur de la scène). */
const POKEMON_MAX_WIDTH = 0.7;
/** Position du centre du Pokémon. */
const POKEMON_CENTER_X = 0.62;
/** Le Pokémon est un peu au-dessus du bas de la scène. */
const POKEMON_BOTTOM = 0.04;

/** Fond + dresseur à gauche + Pokémon à droite, à la taille du cadre. */
export function ProfileScene({ scene, borderRadius = 12 }: { scene: SceneChoice; borderRadius?: number }) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const background = findSceneItem(SCENE_BACKGROUNDS, scene.background);
  const trainer = findSceneItem(SCENE_TRAINERS, scene.trainer);
  const pokemon = findSceneItem(SCENE_POKEMON, scene.pokemon);

  const { width, height } = size;
  const trainerHeight = height * TRAINER_HEIGHT;
  const trainerWidth = trainerHeight * (trainer?.ratio ?? 0.5);
  // Taille du Pokémon proportionnelle à sa taille réelle (d'après le Pokédex)
  const realHeight = pokemon ? kantoHeight(pokemon.id) : null;
  const pokemonPart =
    realHeight === null
      ? POKEMON_HEIGHT
      : Math.min(POKEMON_MAX_HEIGHT, Math.max(POKEMON_MIN_HEIGHT, (TRAINER_HEIGHT * realHeight) / TRAINER_REAL_HEIGHT));
  let pokemonHeight = height * pokemonPart;
  let pokemonWidth = pokemonHeight * (pokemon?.ratio ?? 1);
  if (pokemonWidth > width * POKEMON_MAX_WIDTH) {
    pokemonWidth = width * POKEMON_MAX_WIDTH;
    pokemonHeight = pokemonWidth / (pokemon?.ratio ?? 1);
  }
  // Un grand Pokémon touche le sol et reste dans le cadre ; il passe derrière le dresseur.
  const pokemonBottom = height * Math.min(POKEMON_BOTTOM, Math.max(0, 1 - pokemonHeight / Math.max(height, 1)));
  const pokemonLeft = Math.min(Math.max(0, width * POKEMON_CENTER_X - pokemonWidth / 2), Math.max(0, width - pokemonWidth));
  const pokemonBehind = pokemonPart > 0.7;

  const pokemonImage = !!pokemon?.image && width > 0 && (
    <Image
      source={pokemon.image as never}
      style={{
        position: 'absolute',
        bottom: pokemonBottom,
        left: pokemonLeft,
        width: pokemonWidth,
        height: pokemonHeight,
      }}
      resizeMode="contain"
    />
  );

  return (
    <View
      style={{ flex: 1, borderRadius, overflow: 'hidden', backgroundColor: COLORS.background }}
      onLayout={(event: { nativeEvent: { layout: { width: number; height: number } } }) =>
        setSize({ width: event.nativeEvent.layout.width, height: event.nativeEvent.layout.height })
      }
    >
      {background && (
        <Image
          source={background.image as never}
          style={{ position: 'absolute', left: 0, top: 0, width, height }}
          resizeMode="cover"
        />
      )}
      {pokemonBehind && pokemonImage}
      {trainer && width > 0 && (
        <Image
          source={trainer.image as never}
          style={{
            position: 'absolute',
            bottom: 0,
            left: width * TRAINER_CENTER_X - trainerWidth / 2,
            width: trainerWidth,
            height: trainerHeight,
          }}
          resizeMode="contain"
        />
      )}
      {!pokemonBehind && pokemonImage}
    </View>
  );
}
