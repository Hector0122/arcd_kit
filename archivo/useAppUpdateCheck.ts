// ARCHIVADO (dic 2026) — solo React Native y ninguna app lo usa: PokeV y Vital
// (`src/services/updates.ts`) y Vaulta (`api/updates.ts`) tienen su propia versión, y
// las PWAs se actualizan solas con su service worker. Se deja como referencia.
import { useEffect, useState } from 'react';

interface UpdateInfo {
  version: string;
  downloadUrl: string;
}

/**
 * Compara tags "v1.2.10" vs "v1.2.9" numéricamente por segmento, no como
 * string — un string-compare pondría "v1.10.0" antes que "v1.9.0".
 */
function isNewer(remote: string, current: string) {
  const r = remote.replace(/^v/, '').split('.').map(Number);
  const c = current.replace(/^v/, '').split('.').map(Number);
  for (let i = 0; i < Math.max(r.length, c.length); i++) {
    if ((r[i] ?? 0) !== (c[i] ?? 0)) return (r[i] ?? 0) > (c[i] ?? 0);
  }
  return false;
}

/**
 * Chequeo de "hay versión nueva" contra el último GitHub Release del repo —
 * copiar a cada app (Varo, VaultGaming, Vaulta, Vellum, Veya, Velody) y
 * pasarle su propio `owner/repo` + versión actual (la del `package.json`).
 *
 * Sin instalación silenciosa: Android siempre exige confirmar la instalación
 * de un APK externo (permiso "instalar apps desconocidas" + tap), eso no se
 * puede saltar sin rootear el dispositivo. Lo que este hook automatiza es
 * todo lo anterior — detectar que hay versión nueva y traer el link directo
 * al instalador. El flujo completo, en la pantalla que use el hook:
 *
 *   const update = useAppUpdateCheck('Hector0122/pokev_frontend', '0.0.1');
 *   // update ? mostrar banner/modal con Button "Actualizar" ->
 *   //   Linking.openURL(update.downloadUrl) : null
 *
 * Requiere que el release en GitHub tenga un asset .apk adjunto. Repo
 * público → sin token. Repo privado necesitaría un token y ya no es tan
 * simple (no lo resuelve este hook).
 */
export function useAppUpdateCheck(repo: string, currentVersion: string) {
  const [update, setUpdate] = useState<UpdateInfo | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`https://api.github.com/repos/${repo}/releases/latest`)
      .then((r) => r.json())
      .then((release) => {
        if (cancelled) return;
        const apk = release.assets?.find((a: { name: string }) => a.name.endsWith('.apk'));
        if (apk && isNewer(release.tag_name, currentVersion)) {
          setUpdate({ version: release.tag_name, downloadUrl: apk.browser_download_url });
        }
      })
      .catch(() => {}); // sin conexión o rate-limit de GitHub: simplemente no molesta
    return () => {
      cancelled = true;
    };
  }, [repo, currentVersion]);

  return update;
}
