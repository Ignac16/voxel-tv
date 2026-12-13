# Voxel TV

Una aplicación IPTV moderna construida con **Expo (React Native)** para ver canales de televisión en directo.

![Voxel TV](assets/images/voxel-tv.png)

## Características

- **Reproducción de streams M3U8/HLS** — Soporte nativo con `expo-video`
- **Búsqueda en tiempo real** — Filtra canales por nombre mientras escribes
- **Perfiles de usuario** — Múltiples perfiles con historial individual
- **Modo oscuro/claro** — Tema adaptativo con transiciones suaves
- **Historial de visualización** — Rastrea lo que has visto
- **Multiplataforma** — iOS, Android y Web desde un solo código base

## Stack Tecnológico

| Capa | Tecnología |
|------|------------|
| Framework | Expo Router (React Native) |
| UI | React Native + Reanimated 3 + expo-glass-effect |
| Video | expo-video (HLS/M3U8) |
| Estado | React hooks + AsyncStorage |
| Fuentes | Lexend (expo-google-fonts) |
| Canales | Gran base de datos |

## Estructura del Proyecto

```
voxel-tv/
├── src/
│   ├── app/                # Rutas Expo Router (file-based)
│   │   ├── index.tsx       # Home: lista de canales + carrusel
│   │   ├── channels.tsx    # Vista completa de canales
│   │   ├── media.tsx       # Contenido multimedia (VOD)
│   │   ├── player.tsx      # Reproductor full-screen
│   │   └── settings.tsx    # Configuración
│   ├── components/         # Componentes UI reutilizables
│   │   ├── modals/         # Modales (perfil, settings, player, historial)
│   │   └── ui/             # Primitivas (collapsible, etc.)
│   ├── constants/
│   │   ├── theme.ts        # Colores, tipografía, spacing
│   │   └── profiles.ts     # Perfiles por defecto
│   ├── hooks/              # Hooks personalizados
│   │   ├── use-profiles.ts # Gestión de perfiles
│   │   ├── use-history.ts  # Historial de visualización
│   │   └── use-theme.ts    # Tema oscuro/claro
│   ├── utils/
│   │   └── loadChannels.ts # Carga y tipado de canales
│   └── types/
│       └── profile.ts      # Tipos TypeScript
├── scripts/
│   └── reset-project.js    # Limpia proyecto a estado inicial
├── assets/                 # Imágenes, iconos, fuentes
├── .github/
│   └── ISSUE_TEMPLATE/     # Plantilla "Arreglar canal"
├── app.json                # Configuración Expo
├── eas.json                # Configuración EAS Build
├── package.json
└── tsconfig.json
```

## Primeros Pasos

### Prerrequisitos
- Node.js 18+
- npm / pnpm / yarn
- Expo CLI: `npm install -g expo-cli`
- (Opcional) Android Studio / Xcode para emuladores

### Instalación

```bash
# Clonar repo
git clone https://github.com/Ignac16/voxel-tv.git
cd voxel-tv

# Instalar dependencias
npm install

# Iniciar app Expo
npx expo start
```

### Comandos Útiles

```bash
# Desarrollo
npm start              # Expo dev server
npm run android        # Abre en emulador Android
npm run ios            # Abre en simulador iOS
npm run web            # Abre en navegador (Expo Web)

# Calidad de código
npm run lint           # ESLint (expo lint)

# Reset a plantilla base
npm run reset-project  # Mueve código actual a app-example/
```

## Despliegue

### Expo Application Services (EAS)

```bash
# Configurar proyecto (primera vez)
eas build:configure

# Build desarrollo
eas build --profile development --platform all

# Build preview (internal distribution)
eas build --profile preview --platform all

# Build producción
eas build --profile production --platform all

# Enviar a stores
eas submit --platform ios
eas submit --platform android
```

### Web (Estático)

```bash
npx expo export --platform web
# Output en dist/ — servir con cualquier static host (Netlify, Vercel, Cloudflare Pages)
```

## Contribuir

### Reportar Canales Rotos

Usa la plantilla de issue **"✕ Arreglar canal"** en GitHub Issues para reportar canales que no cargan, se interrumpen u otros problemas.

## Licencia

MIT License — ver [LICENSE](LICENSE) para detalles.

---

**Hecho con ❤️ usando Expo + React Native + Claude Code ❋** 