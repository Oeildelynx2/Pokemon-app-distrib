import { createContext, useContext } from 'react';

/**
 * Accueil sur téléphone en vertical : les panneaux sont plus étroits (deux colonnes)
 * et n'affichent que leur titre, sans la description en dessous.
 */
export const CompactPanelsContext = createContext(false);

export function useCompactPanels() {
  return useContext(CompactPanelsContext);
}

/** Ce qui change sur un panneau en mode compact : il prend la largeur de sa colonne. */
export const compactBox = {
  minWidth: 0,
  maxWidth: undefined,
  alignSelf: 'stretch' as const,
  paddingVertical: 10,
  paddingHorizontal: 12,
};
