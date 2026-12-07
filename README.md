# arcd_kit

Base visual común de las apps de producto: misma rampa de grises, spacing, radios, tipografía, motion e iconos. Cada app conserva su propio color de marca (`primary`/`accent`).

Es un **kit para copiar**, no un paquete instalable. La fuente de verdad es `tokens.ts`. De ahí salen dos formatos:

| Plataforma | Qué se copia al repo de la app |
|---|---|
| **React Native** | `tokens.ts`, `Button.tsx` y `fonts/*.ttf` |
| **Web (PWAs con Vite)** | `tokens.css` (se genera desde `tokens.ts`) y la carpeta `fonts/` (`fonts.css` + `*.woff2`) |

> Abre `preview.html` directo en el navegador (sin servidor ni build) para ver la guía visual: neutros, tipografía, motion y la paleta de cada app.

## Quién lo usa

| App | Plataforma | ¿Usa arcd_kit? | Por qué |
|---|---|---|---|
| **PokeV** | RN | Sí, `tokens.ts` | Familia oscura, marca `pokev` |
| **Vaulta** | RN | Sí, `tokens.ts` | Familia oscura, marca `vaulta` |
| **Vital** | RN | Sí, `tokens.ts` | Familia oscura, marca `vital` |
| **Veya** | PWA | Una copia de `tokens.ts`, solo para colores. Candidata a `tokens.css` | Familia oscura, marca `veya` |
| **Varo** | PWA | Una copia de `tokens.ts`, solo para colores, en claro y oscuro. Candidata a `tokens.css` | Familia, marca `varo` |
| **GameVault** | PWA | Hoy tiene los hex del kit copiados a mano. Candidata a `tokens.css` | Familia oscura, marca `gamevault` |
| Vellum (RN) | RN | Sí, `tokens.ts` | Se queda mientras exista la app nativa |
| **Vellum (web)** | PWA | Sí, `tokens.css` (rediseño pendiente) | Marca `vellum`. **Excepción:** conserva sus temas claro, sepia y oscuro, pero solo en la página de lectura |
| **Viñeta** | PWA | Sí, `tokens.css` (rediseño pendiente) | Marca `vineta`. **Excepción:** conserva el estilo cuaderno (papel cuadriculado, Kalam, trazos a mano), pero solo dentro del área de dibujo |
| **Vibes** | Electron + Expo | Sí, `tokens.css` (rediseño pendiente) | Familia oscura, marca `vibes`. **Excepción:** no cambia de framework; su tema de Tailwind apunta a las variables de los tokens |
| Velody | C++/JUCE | No aplica | No puede consumir TS ni CSS. `brands.velody` queda como referencia de los hex |

Adoptar `tokens.css` en Veya, Varo, GameVault, Vellum (web), Viñeta y Vibes es un paso aparte; este repo no toca las apps.

## Qué se comparte y qué no

| | Compartido | Propio de cada app |
|---|---|---|
| Grises y superficies | `neutrals` → `background`, `surface`, `text*`, `border*`… | |
| Semánticos | `semantic` (success, danger, warning, info) | |
| Spacing, radios, sombras, tamaño de icono | `spacing`, `radius`, `elevation`, `iconSize` | |
| Motion | `motion` (duración, easing, spring) | |
| Tipografía | `fontFamily`, `type` | |
| Marca | | `brands.<app>`: `primary`, `accent`; de ahí salen `onPrimary`, `primarySoft` y `accentSoft` |

### Colores por app

Regla: un solo hex por nombre de color (`hues`). Ninguna app inventa un casi-duplicado.

| Marca (`data-app`) | Dominio | Primary | Accent | Texto sobre primary |
|---|---|---|---|---|
| `varo` | Metas de ahorro | `#2FBF71` verde | `#4C8DFF` azul | blanco (override) |
| `gamevault` | Backlog y ofertas de juegos | `#E5484D` rojo | `#F5A623` ámbar | blanco |
| `vaulta` | Fotos privadas | `#2BD4CE` teal | `#7B6BF5` morado | oscuro |
| `vellum` | Lector con streaks | `#F5A623` ámbar | `#4A7DB8` azul apagado | oscuro |
| `veya` | Pelis, series, anime | `#7B6BF5` morado | `#2BD4CE` teal | blanco |
| `velody` | Separación de stems | `#3B82F6` azul | `#7B6BF5` morado | blanco |
| `pokev` | Cartas Pokémon | `#EE1C25` rojo Pokéball | `#F97316` naranja | blanco |
| `vital` | Equilibrio personal | `#2BD4CE` teal | `#F5A623` ámbar | oscuro |
| `vineta` | Dibujo paso a paso | `#D85A30` coral | `#F5A623` ámbar | blanco |
| `vibes` | Música sin anuncios | `#EC4899` rosa | `#7B6BF5` morado | blanco |

`onPrimary` se calcula con `onColor()`: el texto va en blanco mientras tenga contraste de al menos 3:1 con el color de marca; si no, va en casi-negro (`neutrals[950]`). El teal y el ámbar no llegan a 3:1 con blanco, así que Vaulta, Vital y Vellum llevan texto oscuro.

Vellum, Viñeta y Vibes traían sus propios tonos y se unificaron a `hues`, sin casi-duplicados:

- **Vellum**: su ámbar `#E2A33B` pasa a `#F5A623` (`hues.amber`, el mismo de `warning`). Son casi el mismo color, y ninguno sirve como texto sobre blanco (2.2:1 y 2.0:1), así que el ajuste no cambia nada en claro. En las dos versiones el texto encima va oscuro. El azul `#4A7DB8`, que antes era su primary, queda de accent. Vellum (RN) sigue con el primary azul hasta que vuelva a copiar `tokens.ts`.
- **Viñeta**: su coral `#D85A30` entra como `hues.coral`. Es más oscuro y rojizo que `orange`. Da 3.9:1 con blanco y 5.1:1 sobre el fondo oscuro, así que se lee en los dos modos y lleva texto blanco. El accent es el ámbar de sus estrellas.
- **Vibes**: su rosa `#EC4899` (pink-500) entra como `hues.pink`: 3.5:1 con blanco y 5.6:1 sobre el fondo oscuro. Su violeta `#8B5CF6` se unifica al `purple` del kit (`#7B6BF5`) para el accent.

**Excepción, decisión de Héctor (dic 2026):** `brands.varo` fija `onPrimary: neutrals[0]` (blanco), aunque blanco sobre el verde `#2FBF71` da 2.5:1, por debajo de 3:1. Así se mantiene el blanco que Varo ya usa. Una marca puede fijar su `onPrimary` así en `brands`; si no lo hace, se calcula por contraste.

`brands.vaultgaming` ahora se llama `brands.gamevault`, el nombre real de la app. Nada importaba el nombre viejo.

## Web (PWAs)

### Instalar

1. Copia `tokens.css` y la carpeta `fonts/` (con `fonts.css` y los `.woff2`) al repo de la app. Por ejemplo, `tokens.css` en `src/` y `fonts/` en `public/fonts/`.
2. Impórtalos antes de tu CSS:
   ```css
   @import './tokens.css';
   @import '/fonts/fonts.css'; /* o donde hayas puesto la carpeta */
   ```
3. Marca la app en `<html>`:
   ```html
   <html data-app="varo">                     <!-- claro u oscuro según el sistema -->
   <html data-app="veya" data-theme="dark">   <!-- fijo en oscuro -->
   ```
   Para que el usuario elija el modo, cambia `document.documentElement.dataset.theme` a `'light'` o `'dark'`, o bórralo para volver al sistema. No hay que pasar colores desde JS. El tema queda aplicado desde el primer pintado, sin parpadeo.

Pon `data-app` y `data-theme` en el mismo elemento (lo normal es `<html>`). También funcionan en un contenedor para mostrar varias marcas o modos en una misma página, como en un preview.

### Variables

| Grupo | Variables |
|---|---|
| Colores del tema | Las mismas claves que `AppThemeColors`: `--background`, `--surface`, `--surfaceAlt`, `--border`, `--borderLight`, `--text`, `--textSecondary`, `--textTertiary`, `--textMuted`, `--primary`, `--primarySoft`, `--onPrimary`, `--accent`, `--accentSoft`, `--success`, `--danger`, `--warning`, `--info`, `--overlay`, `--inputBg`, `--cardBg`, `--skeleton` |
| Paleta cruda | `--neutral-0` … `--neutral-950`, `--hue-teal`, `--hue-amber`… (útil para colores de estado, como los de GameVault) |
| Spacing | `--space-xxs` (4px) … `--space-huge` (64px) |
| Radios | `--radius-xs` (6) · `--radius-sm` (10) · `--radius-md` (14) · `--radius-lg` (20) · `--radius-xl` (28) · `--radius-pill` |
| Iconos | `--icon-sm` (18) · `--icon-md` (22) · `--icon-lg` (28) · `--icon-xl` (48) |
| Motion | `--dur-instant` … `--dur-deliberate`, `--ease-standard`, `--ease-decelerate`, `--ease-accelerate` |
| Sombras | `--shadow-sm`, `--shadow-md`, `--shadow-lg` |
| Tipografía | `--font-display`, `--font-mono`, `--font-body`, y el shorthand completo de cada estilo: `--type-display`, `--type-h1`, `--type-h2`, `--type-body`, `--type-bodySm`, `--type-label`, `--type-caption` |

Veya y Varo ya usan estos nombres de color (`var(--textSecondary)`, `var(--surfaceAlt)`). Al adoptar `tokens.css` solo hay que borrar el loop de `tema.ts` que hoy los pone desde JS.

```css
.tarjeta { padding: var(--space-md); border-radius: var(--radius-lg); background: var(--surface); box-shadow: var(--shadow-sm); }
.etiqueta { font: var(--type-label); color: var(--textSecondary); text-transform: uppercase; }
.wordmark { font: var(--type-display); }
.chip { background: var(--primarySoft); color: var(--primary); }
.panel { transition: transform var(--dur-base) var(--ease-standard); }
```

Los springs de `motion.spring` no tienen equivalente en CSS. Para el feedback de press en web basta un `transform: scale(.96)` con `--dur-fast`. Respeta `prefers-reduced-motion`; las tres PWAs ya lo hacen.

### Botones: pill en web

En las PWAs el botón principal es **pill** (`border-radius: var(--radius-pill)`), con `min-height: 44px`, `background: var(--primary)` y `color: var(--onPrimary)`. Las razones:

- En RN, el radio 10 funciona porque va con `borderCurve: 'continuous'` (la superelipse de iOS). En web, `border-radius` solo da arcos circulares (`corner-shape` todavía no tiene soporte amplio), y 10px con arco circular se ve más duro y genérico que en nativo.
- La pill no depende de la curva: se ve igual en cualquier navegador y tamaño.
- Veya y Varo ya usan pill en web (botones, segmentados, chips). Es lo que ya se ve en producción. GameVault (hoy 12px) se alinea cuando adopte `tokens.css`.

En nativo nada cambia: `Button.tsx` sigue con `radius.sm` y la curva continua.

### Iconos en web

Se usa el mismo set que en RN (Material Design Icons) con **`@mdi/js`**: son paths SVG que se importan de uno en uno, con tree-shaking y sin fuente de iconos. Veya, Varo y GameVault ya tienen este componente:

```tsx
import { mdiHomeVariant } from '@mdi/js';

export function Icon({ path, size = 22, className }: { path: string; size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" className={className}>
      <path d={path} fill="currentColor" />
    </svg>
  );
}

<Icon path={mdiHomeVariant} />            // md (22) por default
<Icon path={mdiStar} size={18} />          // sm — o en CSS: width/height: var(--icon-sm)
```

Los tamaños son los de `iconSize`: `sm` 18, `md` 22 (el default), `lg` 28 y `xl` 48. Nunca uses uno menor a `sm`. Los nombres coinciden con los de RN: `home-variant` → `mdiHomeVariant`.

## React Native

### Instalar

1. Copia `tokens.ts` a `<app>/src/theme/tokens.ts`.
2. En `theme/colors.ts`:
   ```ts
   import { createAppTheme, brands } from './tokens';
   export const { light: lightColors, dark: darkColors } = createAppTheme(brands.<app>);
   ```
   Si la app solo tiene modo oscuro, exporta `createAppTheme(brands.<app>).dark` como `colors` estático (así lo hacen Vital y Veya).
3. Los colores de **estado** (ok, riesgo) van a `success`/`danger`/`warning`. Los de **marca** (botón principal, tab activo) van a `primary`/`accent`, y el texto encima de `primary` va en `onPrimary`.

### Botones

`Button.tsx` reemplaza al `Button` nativo de RN, que no acepta `borderRadius` y se ve distinto en cada plataforma. Usa radio `radius.sm` (10) con `borderCurve: 'continuous'` y tiene tres variantes: `primary` (relleno de marca y texto `onPrimary`), `danger` y `ghost`. El feedback de press es un scale con `motion.spring.press` (Reanimated). Ajusta el import de `useTheme` al de tu app.

### Motion

| Token | Duración | Uso |
|---|---|---|
| `instant` | 100ms | checkbox, toggle |
| `fast` | 150ms | hover, tabs |
| `base` | 220ms | modal, card |
| `slow` | 350ms | pantalla completa |
| `deliberate` | 500ms | onboarding, hero |

```tsx
withTiming(v, { duration: motion.duration.base, easing: Easing.bezier(...motion.easing.standard) });
withSpring(v, motion.spring.press);
```

Requiere `react-native-reanimated` y su plugin al final de `babel.config.js`.

### Tipografía

- **Archivo Black** (`display`): titulares, empty states y números "hero". Una o dos veces por pantalla.
- **IBM Plex Mono** (`mono`): labels, cifras, timestamps, badges y nav.
- **Body**: la fuente del sistema, a propósito. Es la más legible en párrafos largos.

`type.label` y `type.caption` **no llevan `fontWeight`**. En Android, combinar una `fontFamily` custom con `fontWeight` hace que RN busque una variante de peso que no existe y caiga en silencio a la fuente del sistema. El `.ttf` de Plex Mono ya es Medium.

Para enlazar las fuentes: copia `fonts/*.ttf` a `<app>/assets/fonts/`, agrega `react-native.config.js` con `assets: ['./assets/fonts']`, corre `npx react-native-asset` y recompila. Con Expo se usa `useFonts` de `expo-font`.

### Iconos

`react-native-vector-icons` 10.3 con el set **`MaterialCommunityIcons`** y los tamaños de `iconSize`. En Android, agrega `apply from: file("../../node_modules/react-native-vector-icons/fonts.gradle")` al final de `android/app/build.gradle`. En iOS, agrega `MaterialCommunityIcons.ttf` a `UIAppFonts` en `Info.plist` y corre `pod install`. Después recompila.

## Mantenimiento

Al tocar `tokens.ts`, regenera lo que depende de él antes de hacer commit:

```bash
node scripts/build-tokens-css.mjs    # tokens.css
node scripts/sync-preview-data.mjs   # preview.html
```

Ambos necesitan Node ≥ 22.18. CI corre `node scripts/build-tokens-css.mjs --check`, que falla si `tokens.css` no coincide con `tokens.ts`. También revisa los tipos de `tokens.ts`.

`preview.html` es HTML estático generado: `BRANDS` e `ICONS` en `scripts/sync-preview-data.mjs` son contenido editorial (nombre, dominio, icono de ejemplo). Los hex de marca salen de `tokens.ts`.

## Archivo

`archivo/useAppUpdateCheck.ts` era solo para RN y ninguna app lo usa. PokeV, Vital y Vaulta tienen su propio `updates.ts` con el mismo mecanismo (GitHub Release + APK), y las PWAs se actualizan con su service worker. Se guarda solo como referencia.
