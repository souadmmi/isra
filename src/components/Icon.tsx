/**
 * Jeu d'icônes SVG reproduisant fidèlement les tracés des prototypes
 * (icônes « line » : remplissage transparent, contour `currentColor`).
 *
 * On reproduit les SVG à la main via react-native-svg plutôt que d'utiliser
 * une bibliothèque d'icônes générique, comme demandé au cahier des charges.
 */
import Svg, { Circle, Line, Path, Polyline } from 'react-native-svg';

export type IconName =
  | 'home'
  | 'tracker'
  | 'mosque'
  | 'settings'
  | 'check'
  | 'chevron-right'
  | 'chevron-left'
  | 'clock'
  | 'search'
  | 'navigation'
  | 'bell'
  | 'alert'
  | 'trend';

interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
}

export function Icon({ name, size = 22, color = '#fff', strokeWidth = 2 }: IconProps) {
  const stroke = {
    stroke: color,
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none' as const,
  };

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'home' && (
        <>
          <Path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" {...stroke} />
          <Polyline points="9 22 9 12 15 12 15 22" {...stroke} />
        </>
      )}
      {name === 'tracker' && (
        <>
          <Line x1="18" y1="20" x2="18" y2="10" {...stroke} />
          <Line x1="12" y1="20" x2="12" y2="4" {...stroke} />
          <Line x1="6" y1="20" x2="6" y2="14" {...stroke} />
        </>
      )}
      {name === 'mosque' && (
        <>
          <Path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" {...stroke} />
          <Circle cx="12" cy="10" r="3" {...stroke} />
        </>
      )}
      {name === 'settings' && (
        <>
          <Circle cx="12" cy="12" r="3" {...stroke} />
          <Path
            d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"
            {...stroke}
          />
        </>
      )}
      {name === 'check' && <Polyline points="20 6 9 17 4 12" {...stroke} strokeWidth={3} />}
      {name === 'chevron-right' && <Polyline points="9 18 15 12 9 6" {...stroke} />}
      {name === 'chevron-left' && <Polyline points="15 18 9 12 15 6" {...stroke} />}
      {name === 'clock' && (
        <>
          <Circle cx="12" cy="12" r="9" {...stroke} />
          <Polyline points="12 7 12 12 15 14" {...stroke} />
        </>
      )}
      {name === 'search' && (
        <>
          <Circle cx="11" cy="11" r="7" {...stroke} />
          <Line x1="20" y1="20" x2="16.65" y2="16.65" {...stroke} />
        </>
      )}
      {name === 'navigation' && (
        <Polyline points="3 11 22 2 13 21 11 13 3 11" {...stroke} />
      )}
      {name === 'bell' && (
        <>
          <Path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" {...stroke} />
          <Path d="M13.7 21a2 2 0 0 1-3.4 0" {...stroke} />
        </>
      )}
      {name === 'alert' && (
        <>
          <Path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" {...stroke} />
          <Line x1="12" y1="9" x2="12" y2="13" {...stroke} />
          <Line x1="12" y1="17" x2="12.01" y2="17" {...stroke} />
        </>
      )}
      {name === 'trend' && (
        <>
          <Polyline points="3 17 9 11 13 15 21 7" {...stroke} />
          <Polyline points="14 7 21 7 21 14" {...stroke} />
        </>
      )}
    </Svg>
  );
}
