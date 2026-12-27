// =====================================================================
// CARTES SPÉCIALES SUR LE PLATEAU
// Où afficher les infos de la partie par-dessus l'image full art.
// Chaque zone : [gauche, haut, largeur, hauteur] en % de la carte.
//   hp       : la barre de PV (à la place des PV imprimés et du symbole de type)
//   energies : les Énergies attachées (bandeau noir de l'attaque GX)
//   statuses : les statuts (bandeau noir en dessous)
//   darkText : écrire en foncé (pour une zone claire)
// Une carte spéciale qui n'est pas dans cette liste garde l'affichage normal sur le plateau.
// =====================================================================

export type Zone = [number, number, number, number];
/** darkText : texte foncé (zone claire, comme le bandeau jaune des cartes Pocket) */
export type SkinBoardLayout = { hp: Zone; energies: Zone; statuses: Zone; darkText?: boolean };

// Cartes ex Pocket : Énergies dans la barre vide (ex-Faiblesse), statuts dans le bandeau jaune vide.
const POCKET_EX: SkinBoardLayout = {
  hp: [71.5, 3.2, 23.7, 6.1],
  energies: [9, 86.2, 40, 2.6],
  statuses: [40, 91, 50, 4.6],
  darkText: true,
};

export const SKIN_BOARD_LAYOUTS: Record<string, SkinBoardLayout> = {
  'tokotoro-gx-fullart': { hp: [69.8, 2.5, 26.6, 6.4], energies: [7.7, 71.3, 85.4, 4.6], statuses: [7.7, 77.2, 84.9, 5.0] },
  'hooh-gx-fullart': { hp: [69.8, 2.6, 26.6, 6.4], energies: [7.7, 71.5, 85.4, 4.6], statuses: [7.7, 77.4, 84.9, 8.0] },
  'tokopisco-gx-fullart': { hp: [69.7, 2.5, 26.6, 6.4], energies: [7.7, 71.3, 85.5, 4.6], statuses: [7.7, 77.2, 84.8, 8.0] },
  'mackogneur-gx-fullart': { hp: [69.7, 2.5, 26.6, 6.4], energies: [7.4, 71.3, 85.7, 4.6], statuses: [7.4, 77.2, 85.1, 8.0] },
  'lougaroc-diurne-gx-fullart': { hp: [69.8, 2.0, 26.6, 6.3], energies: [7.7, 71.2, 85.4, 4.5], statuses: [7.7, 77.1, 84.9, 4.9] },
  'marshadow-gx-fullart': { hp: [69.7, 2.5, 26.6, 6.4], energies: [7.7, 71.3, 85.4, 4.6], statuses: [7.7, 77.2, 84.9, 8.0] },
  'grotadmorv-gx-fullart': { hp: [69.7, 2.7, 26.6, 6.4], energies: [7.7, 71.3, 85.4, 4.5], statuses: [7.7, 77.2, 84.9, 8.0] },
  'darkrai-gx-fullart': { hp: [69.8, 2.1, 26.5, 6.4], energies: [7.7, 71.2, 85.4, 4.6], statuses: [7.7, 77.1, 84.9, 8.0] },
  'boumata-gx-fullart': { hp: [69.7, 2.6, 26.6, 6.4], energies: [7.7, 71.4, 85.5, 4.6], statuses: [7.7, 77.3, 84.8, 8.0] },
  'feunard-alola-gx-fullart': { hp: [69.8, 2.7, 26.6, 6.3], energies: [7.7, 71.4, 85.4, 4.6], statuses: [7.7, 77.2, 84.9, 8.0] },
  'lucanon-gx-fullart': { hp: [69.7, 2.6, 26.6, 6.4], energies: [7.7, 71.4, 85.4, 4.5], statuses: [7.7, 77.2, 84.9, 8.0] },
  'tokorico-gx-fullart': { hp: [69.7, 2.7, 26.6, 6.3], energies: [7.7, 71.4, 85.4, 4.6], statuses: [7.7, 77.2, 84.9, 8.0] },
  'predasterie-gx-fullart': { hp: [69.7, 2.6, 26.6, 6.4], energies: [7.7, 71.4, 85.4, 4.5], statuses: [7.7, 77.2, 84.9, 8.0] },
  'lougaroc-crepu-gx-fullart': { hp: [69.8, 2.7, 26.6, 6.3], energies: [7.7, 71.3, 85.4, 4.6], statuses: [7.7, 77.2, 84.9, 7.9] },
  'metalosse-gx-fullart': { hp: [69.8, 2.6, 26.6, 6.4], energies: [7.7, 71.4, 85.4, 4.5], statuses: [7.7, 77.2, 84.9, 8.0] },
  'ekaiser-gx-fullart': { hp: [69.7, 2.6, 26.6, 6.4], energies: [7.7, 71.4, 85.5, 4.5], statuses: [7.7, 77.2, 84.8, 5.0] },
  'artikodin-pocket': POCKET_EX,
  'electhor-pocket': POCKET_EX,
  'sulfura-pocket': POCKET_EX,
};
