/**
 * Conteneur d'écran : applique le fond du thème + la safe area haute, et
 * réserve l'espace bas pour la barre de navigation flottante.
 *
 * Par défaut le contenu est scrollable (la plupart des écrans le sont) ; passer
 * `scroll={false}` pour un écran plein cadre (blocage, focus…).
 */
import { ScrollView, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomNavInset, Spacing } from '@/theme/layout';
import { useTheme } from '@/theme/useTheme';

interface ScreenProps {
  children: React.ReactNode;
  scroll?: boolean;
  /** Réserver la place de la bottom nav en bas (écrans à onglets). */
  withBottomNav?: boolean;
  /** Padding horizontal du contenu. */
  padded?: boolean;
  /** Couleur de fond personnalisée (sinon thème). */
  background?: string;
  contentStyle?: ViewStyle;
}

export function Screen({
  children,
  scroll = true,
  withBottomNav = false,
  padded = true,
  background,
  contentStyle,
}: ScreenProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const paddingTop = insets.top;
  const paddingBottom = (withBottomNav ? BottomNavInset : Spacing.xl) + insets.bottom;
  const paddingHorizontal = padded ? Spacing.xl : 0;

  const bg = background ?? theme.background;

  if (!scroll) {
    return (
      <View
        style={[{ flex: 1, backgroundColor: bg, paddingTop, paddingHorizontal }, contentStyle]}>
        {children}
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: bg }}
      contentContainerStyle={[{ paddingTop, paddingBottom, paddingHorizontal }, contentStyle]}
      showsVerticalScrollIndicator={false}>
      {children}
    </ScrollView>
  );
}
