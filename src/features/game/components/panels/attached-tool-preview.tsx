import { Text, View } from 'react-native';

import { TrainerHandCard } from '@/features/game/components/cards/trainer-hand-card';
import type { TrainerCard } from '@/features/game/types';
import type { SkinOwner } from '@/features/shop/skins-context';
import { styles } from './attached-tool-preview.styles';

// skinOwner : à qui est l'Outil (pour afficher sa version or s'il l'a débloquée)
export function AttachedToolPreview({ card, skinOwner }: { card: TrainerCard; skinOwner?: SkinOwner }) {
  return (
    <View style={styles.attachedToolPreview}>
      <Text style={styles.attachedToolPreviewTitle}>Outil attaché</Text>
      <TrainerHandCard
        card={card}
        disabled={false}
        isSelected={false}
        onPress={() => {}}
        skinOwner={skinOwner}
      />
    </View>
  );
}
