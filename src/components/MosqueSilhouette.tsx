/**
 * Silhouette de mosquée en bas des écrans de blocage / focus.
 * Portage fidèle du SVG du prototype `blocage` (viewBox 400×380) en
 * react-native-svg : minarets, coupoles, façade.
 */
import { Circle, Ellipse, Path, Rect, Svg } from 'react-native-svg';

interface MosqueSilhouetteProps {
  width: number;
  color?: string;
}

export function MosqueSilhouette({ width, color = 'rgba(0,0,0,0.4)' }: MosqueSilhouetteProps) {
  const height = (width * 380) / 400;
  return (
    <Svg width={width} height={height} viewBox="0 0 400 380" preserveAspectRatio="xMidYMax meet">
      {/* Minaret gauche extérieur */}
      <Path d="M20,185 L16,212 L24,212 Z" fill={color} />
      <Circle cx="20" cy="215" r="3.5" fill={color} />
      <Ellipse cx="20" cy="227" rx="14" ry="13" fill={color} />
      <Rect x="2" y="240" width="36" height="4" fill={color} />
      <Rect x="11" y="244" width="18" height="12" fill={color} />
      <Rect x="5" y="256" width="30" height="3" fill={color} />
      <Rect x="11" y="259" width="18" height="121" fill={color} />

      {/* Minaret gauche intérieur */}
      <Path d="M55,115 L49,155 L61,155 Z" fill={color} />
      <Circle cx="55" cy="158" r="4.5" fill={color} />
      <Ellipse cx="55" cy="174" rx="18" ry="16" fill={color} />
      <Rect x="34" y="190" width="42" height="4.5" fill={color} />
      <Rect x="44" y="194.5" width="22" height="14" fill={color} />
      <Rect x="37" y="208.5" width="36" height="3.5" fill={color} />
      <Rect x="44" y="212" width="22" height="168" fill={color} />

      {/* Corps + grande coupole */}
      <Path
        d="M 62,380 L 62,305 Q 62,280 80,280 C 80,195 320,195 320,280 Q 338,280 338,305 L 338,380 Z"
        fill={color}
      />
      <Path d="M200,174 L196,202 L204,202 Z" fill={color} />
      <Circle cx="200" cy="205" r="3" fill={color} />
      <Ellipse cx="200" cy="216" rx="14" ry="10" fill={color} />

      {/* Minaret droit intérieur */}
      <Path d="M345,115 L339,155 L351,155 Z" fill={color} />
      <Circle cx="345" cy="158" r="4.5" fill={color} />
      <Ellipse cx="345" cy="174" rx="18" ry="16" fill={color} />
      <Rect x="324" y="190" width="42" height="4.5" fill={color} />
      <Rect x="334" y="194.5" width="22" height="14" fill={color} />
      <Rect x="327" y="208.5" width="36" height="3.5" fill={color} />
      <Rect x="334" y="212" width="22" height="168" fill={color} />

      {/* Minaret droit extérieur */}
      <Path d="M380,185 L376,212 L384,212 Z" fill={color} />
      <Circle cx="380" cy="215" r="3.5" fill={color} />
      <Ellipse cx="380" cy="227" rx="14" ry="13" fill={color} />
      <Rect x="362" y="240" width="36" height="4" fill={color} />
      <Rect x="371" y="244" width="18" height="12" fill={color} />
      <Rect x="365" y="256" width="30" height="3" fill={color} />
      <Rect x="371" y="259" width="18" height="121" fill={color} />
    </Svg>
  );
}
