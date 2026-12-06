import { useFonts } from 'expo-font';

/**
 * Import **par graisse**, pas depuis l'index du paquet.
 *
 * L'index de chaque paquet `@expo-google-fonts` réexporte toutes les graisses
 * et italiques de la famille : Metro les embarquerait toutes. Les sous-chemins
 * ne tirent que le nécessaire.
 */
import { IBMPlexSans_400Regular } from '@expo-google-fonts/ibm-plex-sans/400Regular';
import { IBMPlexSans_500Medium } from '@expo-google-fonts/ibm-plex-sans/500Medium';
import { IBMPlexSans_600SemiBold } from '@expo-google-fonts/ibm-plex-sans/600SemiBold';
import { IBMPlexSans_700Bold } from '@expo-google-fonts/ibm-plex-sans/700Bold';
import { IBMPlexMono_500Medium } from '@expo-google-fonts/ibm-plex-mono/500Medium';
import { IBMPlexMono_600SemiBold } from '@expo-google-fonts/ibm-plex-mono/600SemiBold';

/**
 * Rien ne doit s'afficher avant que les polices soient prêtes : l'identité
 * repose sur la distinction sans / mono, et un rendu en police système
 * donnerait une première impression qui n'est pas le produit.
 *
 * **Six fichiers, deux familles.** IBM Plex Sans (400, 500, 600, 700) pour le
 * texte, IBM Plex Mono (500, 600) pour les données mesurées. Inter, Bebas Neue
 * et Plex Sans Condensed ont été retirées avec la refonte : elles pesaient
 * huit fichiers de plus au démarrage, pour trois échelles qui se
 * contredisaient à l'écran.
 */
export function useAppFonts(): boolean {
  const [loaded, error] = useFonts({
    IBMPlexSans_400Regular,
    IBMPlexSans_500Medium,
    IBMPlexSans_600SemiBold,
    IBMPlexSans_700Bold,
    IBMPlexMono_500Medium,
    IBMPlexMono_600SemiBold,
  });

  // Un échec de chargement ne doit pas figer l'app sur un écran vide : on
  // dégrade sur la police système plutôt que de bloquer un utilisateur en panne.
  return loaded || error !== null;
}
