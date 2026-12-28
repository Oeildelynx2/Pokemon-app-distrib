// =====================================================================
// SCÈNE DU PROFIL : un fond, un dresseur (à gauche) et un Pokémon (à droite).
//
// Pour ajouter une image :
//   1. mets le PNG (fond transparent pour les dresseurs et Pokémon) dans assets/images/profil/
//   2. ajoute une ligne dans la bonne liste ci-dessous : { id, name, image: require(...), ratio }
//      id    : en minuscules, sans espace ni accent (il est enregistré en base)
//      ratio : largeur ÷ hauteur de l'image (ex : 312 × 632 → 0.49), pour la poser au sol
// =====================================================================

import { KANTO_POKEMON } from './kanto-pokemon';

// locked : à débloquer avec une quête (voir server/rewards.js et server/shop.js LOCKED_TRAINERS)
export type SceneItem = { id: string; name: string; image: unknown; ratio?: number; locked?: boolean };

export const SCENE_BACKGROUNDS: SceneItem[] = [
  {
    id: 'coucher-de-soleil',
    name: 'Coucher de soleil',
    image: require('../../../../assets/images/profil/fond-coucher-de-soleil.png'),
    ratio: 735 / 386,
  },
];

export const SCENE_TRAINERS: SceneItem[] = [
  { id: 'red', name: 'Red', image: require('../../../../assets/images/profil/dresseur-red.png'), ratio: 312 / 632 },
  // Débloqués avec les quêtes spéciales
  {
    id: 'pierre',
    name: 'Pierre',
    image: require('../../../../assets/images/profil/dresseur-pierre.png'),
    ratio: 243 / 632,
    locked: true,
  },
  {
    id: 'ondine',
    name: 'Ondine',
    image: require('../../../../assets/images/profil/dresseur-ondine.png'),
    ratio: 432 / 632,
    locked: true,
  },
  {
    id: 'sacha',
    name: 'Sacha',
    image: require('../../../../assets/images/profil/dresseur-sacha.png'),
    ratio: 281 / 632,
    locked: true,
  },
  {
    id: 'joelle',
    name: 'Infirmière Joëlle',
    image: require('../../../../assets/images/profil/dresseur-joelle.png'),
    ratio: 251 / 632,
    locked: true,
  },
  {
    id: 'jessie',
    name: 'Jessie',
    image: require('../../../../assets/images/profil/dresseur-jessie.png'),
    ratio: 298 / 632,
    locked: true,
  },
  {
    id: 'james',
    name: 'James',
    image: require('../../../../assets/images/profil/dresseur-james.png'),
    ratio: 227 / 632,
    locked: true,
  },
  {
    id: 'jessie-james',
    name: 'Team Rocket',
    image: require('../../../../assets/images/profil/dresseur-jessie-james.png'),
    ratio: 477 / 632,
    locked: true,
  },
  {
    id: 'giovanni',
    name: 'Giovanni',
    image: require('../../../../assets/images/profil/dresseur-giovanni.png'),
    ratio: 501 / 632,
    locked: true,
  },
];

export const SCENE_POKEMON: SceneItem[] = [
  // Pas de Pokémon (choix par défaut tant que le joueur n'en a pas débloqué)
  { id: 'aucun', name: 'Aucun', image: null },
  // Pokémon de Kanto (débloqués dans la boutique)
  ...KANTO_POKEMON.map(({ id, name, image, ratio }) => ({ id, name, image, ratio })),
];

export type SceneChoice = { background: string; trainer: string; pokemon: string };

/** Choix par défaut (le premier de chaque liste). */
export const DEFAULT_SCENE: SceneChoice = {
  background: SCENE_BACKGROUNDS[0]?.id ?? '',
  trainer: SCENE_TRAINERS[0]?.id ?? '',
  pokemon: SCENE_POKEMON[0]?.id ?? '',
};

/** Valeur enregistrée en base : `bg=coucher-de-soleil&trainer=red&pokemon=lixy`. */
export function encodeScene(scene: SceneChoice) {
  return `bg=${scene.background}&trainer=${scene.trainer}&pokemon=${scene.pokemon}`;
}

export function decodeScene(value: string | null | undefined): SceneChoice {
  const params = new Map(
    (value ?? '')
      .split('&')
      .filter(Boolean)
      .map((part) => part.split('=') as [string, string])
  );
  const pick = (list: SceneItem[], id: string | undefined, fallback: string) =>
    list.some((item) => item.id === id) ? (id as string) : fallback;
  return {
    background: pick(SCENE_BACKGROUNDS, params.get('bg'), DEFAULT_SCENE.background),
    trainer: pick(SCENE_TRAINERS, params.get('trainer'), DEFAULT_SCENE.trainer),
    pokemon: pick(SCENE_POKEMON, params.get('pokemon'), DEFAULT_SCENE.pokemon),
  };
}

export const findSceneItem = (list: SceneItem[], id: string) => list.find((item) => item.id === id) ?? null;
