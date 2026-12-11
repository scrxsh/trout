# Trout Design System (`design.md`)

> Sistema de diseño unificado para **Trout** (Vigilancia Epidemiológica y Salud Comunitaria · Chiquinquirá), basado en **Material Design 3 (M3)** con superficies tonales sólidas, jerarquía clara, bordes sobrios y accesibilidad **WCAG 2.2 AA**.

---

## 1. Principios de diseño

1. **Identidad territorial y sanitaria:** Base cromática azul institucional (`#1a4480`) con acentos semánticos controlados para urgencias y alertas sanitarias.
2. **Jerarquía tonal antes que sombras decorativas:** La profundidad entre lienzo, tarjetas y paneles se expresa mediante niveles de superficie (`background` → `surface` → `surface-container-*`) y bordes sutiles `outline-variant`.
3. **Contención sobria (regla 1:3):** No anidar tarjetas dentro de tarjetas ni combinar en un mismo bloque borde grueso, sombra profunda y `backdrop-blur`. Las superficies rutinarias y los modales usan fondos sólidos opacos.
4. **Accesibilidad y semántica nativa:**
   - Controles nativos (`<button>`, `<a>`, `<dialog>`, `<input>`, `<select>`).
   - Sin estado comunicado únicamente por color: todo estado crítico, advertencia, informativo o de éxito combina color + icono + etiqueta de texto.
   - Soporte real para `light`, `.dark`, `.high-contrast`, `@media (forced-colors: active)` y `@media (prefers-reduced-motion: reduce)`.
   - Targets táctiles cómodos (`>= 44px` en acciones primarias y móviles) e indicadores de foco visibles con `:focus-visible`.

---

## 2. Sistema de color y tokens CSS

Todos los tokens viven en [`frontend/src/styles.css`](frontend/src/styles.css) bajo `@theme` (modo claro por defecto), `.dark` y `.high-contrast`.

### 2.1 Roles principales (Modo Claro — Rework frío-neutro armonizado)

Se eliminan los subtonos rosados/cálidos anteriores en favor de neutros fríos armonizados con el azul primario `#1a4480`, y se corrigen los contenedores `secondary-container` y `tertiary-container` para cumplir con la relación tonal M3.

| Token | Valor Claro | Valor Oscuro (`.dark`) | Alto Contraste (`.high-contrast`) | Uso |
| :--- | :--- | :--- | :--- | :--- |
| `--color-primary` | `#1a4480` | `#8eb5ff` | `#facc15` | Acción principal, foco, enlaces activos |
| `--color-on-primary` | `#ffffff` | `#082d5c` | `#000000` | Texto/icono sobre `primary` |
| `--color-primary-container` | `#d8e3f8` | `#284a7d` | `#423300` | Contenedor tonal activo (chips, tabs, icon boxes) |
| `--color-on-primary-container` | `#102d5c` | `#d7e2ff` | `#fef08a` | Contenido sobre `primary-container` |
| `--color-secondary` | `#c63535` | `#ff8a87` | `#ff5c5c` | Acento sanitario / acción urgente |
| `--color-on-secondary` | `#ffffff` | `#5c0008` | `#000000` | Contenido sobre `secondary` |
| `--color-secondary-container` | `#ffdad6` | `#8f252a` | `#5c0008` | Contenedor suave de alerta/énfasis secundario |
| `--color-on-secondary-container` | `#5c0008` | `#ffdad7` | `#ffdad7` | Contenido sobre `secondary-container` |
| `--color-tertiary` | `#0b5694` | `#8bc4ff` | `#38bdf8` | Etiquetas técnicas, metadatos y acento auxiliar |
| `--color-on-tertiary` | `#ffffff` | `#003354` | `#000000` | Contenido sobre `tertiary` |
| `--color-tertiary-container` | `#cfe5ff` | `#07507e` | `#083344` | Contenedor informativo auxiliar |
| `--color-on-tertiary-container` | `#00315a` | `#cce5ff` | `#bae6fd` | Contenido sobre `tertiary-container` |

### 2.2 Superficies, texto y contornos

| Token | Claro | Oscuro | Alto Contraste | Uso |
| :--- | :--- | :--- | :--- | :--- |
| `--color-background` | `#f3f6fa` | `#101722` | `#000000` | Lienzo base de la aplicación |
| `--color-on-background` | `#141b24` | `#f1f5f9` | `#ffffff` | Texto base sobre lienzo |
| `--color-surface` | `#ffffff` | `#182231` | `#0b0d12` | Tarjetas principales, cabeceras y modales |
| `--color-on-surface` | `#141b24` | `#f1f5f9` | `#ffffff` | Títulos y contenido principal |
| `--color-on-surface-variant` | `#445063` | `#c4cedd` | `#e2e8f0` | Subtítulos, descripciones, labels secundarios |
| `--color-surface-container-lowest` | `#ffffff` | `#111926` | `#000000` | Máximo contraste de superficie |
| `--color-surface-container-low` | `#f7f9fc` | `#151e2b` | `#05070a` | Campos de formulario, filas suaves, subpaneles |
| `--color-surface-container` | `#eef2f7` | `#202c3d` | `#141821` | Inputs de búsqueda, botones tonales neutros |
| `--color-surface-container-high` | `#e4eaf2` | `#29384d` | `#1f2533` | Hover de controles neutros, contenedores elevados |
| `--color-surface-container-highest` | `#dae2ec` | `#32435b` | `#293142` | Estados seleccionados neutros |
| `--color-outline` | `#5c687a` | `#aeb8c7` | `#e2e8f0` | Textos de soporte, iconos secundarios, bordes fuertes |
| `--color-outline-variant` | `#c7d1df` | `#4b596c` | `#facc15` | Divisores, bordes sobrios de tarjetas y modales |

### 2.3 Tokens semánticos de estado (obligatorios en lugar de `red-*` / `amber-*` / `emerald-*`)

| Estado | Base / Texto sobre base | Container / Texto sobre container | Uso |
| :--- | :--- | :--- | :--- |
| **Crítica (`status-critical`)** | `#c62828` / `#ffffff` (oscuro `#ff8a80` / `#5c0008`) | `#fde8e8` / `#7f1d1d` (oscuro `#5f1417` / `#ffdada`) | Alertas críticas, acción destructiva, error severo |
| **Advertencia (`status-warning`)** | `#b45309` / `#ffffff` (oscuro `#fbbf24` / `#451a03`) | `#fef3c7` / `#78350f` (oscuro `#4d2d07` / `#fde68a`) | Advertencias, vigilancia preventiva |
| **Informativa (`status-info`)** | `#0b5694` / `#ffffff` (oscuro `#8bc4ff` / `#003354`) | `#dceeff` / `#00315a` (oscuro `#0b4470` / `#cfe5ff`) | Boletines informativos, métricas informativas |
| **Éxito / Operativo (`status-success`)** | `#157f3d` / `#ffffff` (oscuro `#4ade80` / `#052e16`) | `#dcfce7` / `#14532d` (oscuro `#114224` / `#bbf7d0`) | Estados resueltos/completados, servidor operativo |
| **Error (`error`)** | `#ba1a1a` / `#ffffff` (oscuro `#ffb4ab` / `#690005`) | `#ffdad6` / `#410002` (oscuro `#93000a` / `#ffdad6`) | Validación de formularios y fallos de red |

> **Regla de variante oscura:** `@custom-variant dark` incluye tanto `.dark` como `.high-contrast` para evitar que utilidades condicionales pierdan contraste en modo alto contraste. No usar clases Tailwind de color fijo (`bg-emerald-*`, `text-red-*`, `bg-gray-*`) en componentes de aplicación.

---

## 3. Tipografía y jerarquía

- **Familia:** `"Open Sans", system-ui, sans-serif` (variables `--font-headline`, `--font-body`, `--font-label`).
- **Roles:**
  - `h1` de página (`text-2xl sm:text-3xl font-extrabold tracking-tight text-on-surface`): único `h1` por vista principal.
  - `h2` de sección / título de modal (`text-lg sm:text-xl font-bold text-on-surface`).
  - `h3` de tarjeta o subpanel (`text-sm sm:text-base font-bold text-on-surface`).
  - `body` (`text-sm text-on-surface-variant leading-relaxed`).
  - `label` (`text-xs font-semibold text-on-surface` o metadato `text-[11px] font-bold uppercase tracking-wider text-tertiary`).
- **Números:** usar `tabular-nums` en contadores, fechas, porcentajes y métricas KPI.

---

## 4. Escala de bordes, superficies y elevación

### 4.1 Páginas y tarjetas
- **Cabecera de módulo (`.m3-page-header`):** `bg-surface rounded-2xl p-5 sm:p-6 shadow-card border border-outline-variant/45`. Incluye contenedor tonal de icono (`size-11 rounded-xl`), `h1`, descripción corta en `text-on-surface-variant`, chips resumen opcionales y la acción principal o control de filtros.
- **Tarjetas estándar (`.m3-card`):** `bg-surface rounded-2xl border border-outline-variant/45 shadow-card`.
- **Tarjetas compactas (alertas no destacadas, KPIs secundarios):** `bg-surface-container-low/80 rounded-xl border border-outline-variant/45`.

### 4.2 Regla estricta para Modales y Diálogos (actuales y futuros)
Todo modal en Trout **debe** seguir exactamente estas reglas:
1. **Elemento nativo `<dialog>`:** abierto con `showModal()` (mediante `openNativeDialog()`), con `closedby="any"` (y fallback por coordenadas para navegadores sin `closedBy`) salvo formularios con cambios críticos sin guardar.
2. **Contención de scroll:** regida globalmente por `dialog:modal { overscroll-behavior: contain; }` y `dialog::backdrop { overflow: hidden; overscroll-behavior: contain; background-color: rgb(15 23 42 / 0.52); }` sin mutar `overflow` en `<html>` ni `<body>`.
3. **Bordes sobrios (obligatorio):** `rounded-xl` (`12px`) y `border border-outline-variant/60` sobre superficie sólida `bg-surface text-on-surface shadow-floating`. **Prohibido** usar `rounded-3xl`, `backdrop-blur-*` en el backdrop o `ring-1` difuso.
4. **Estructura interna limpia:**
   - Barra superior de acento (`h-1 w-full`) cuando el modal tenga semántica de severidad/tipo (`Critica`, `Advertencia`, `Informativa`, `Cerrar sesión`).
   - Cabecera (`border-b border-outline-variant/35 px-5 py-4`) con icono en caja tonal `size-9 rounded-lg`, título (`h2` con `id` enlazado por `aria-labelledby`) y botón cerrar nativo con `aria-label`.
   - Cuerpo con fondo limpio `bg-surface` y divisores sutiles `border-outline-variant/25` (evitando tarjetas dentro de tarjetas).
   - Pie fijo (`border-t border-outline-variant/35 bg-surface-container-low/60 px-5 py-3.5`) con acción segura (`Cancelar` con `autofocus` en diálogos destructivos) a la izquierda/secundaria y acción principal a la derecha.
5. **Color dinámico según tipo (ej. Modal de Alertas):** el header, icono, barra de acento, selector segmentado y botón primario cambian sus tokens según el tipo elegido (`status-critical`, `status-warning`, `status-info`).

---

## 5. Patrón universal de filtros

1. **Ocultos por defecto:** todo estado de panel de filtros (`showFilters`, `mostrarFiltros`) debe inicializar en **`false`**.
2. **Disparador unificado (`.filters`):** botón junto a la barra de búsqueda o en la cabecera del módulo con icono `filter_list`, texto `Filtros`, `[attr.aria-expanded]="mostrarFiltros()"` y badge numérico con `bg-primary text-on-primary` cuando hay filtros activos.
3. **Panel desplegable:** separado por `border-t border-outline-variant/30 pt-4`, controles con `<label>` visible y explícito (`for` + `id`), botón `Limpiar filtros` deshabilitado cuando no hay filtros activos y contador de resultados en chip tonal.

---

## 6. Autenticación: Login y Registro

- **Composición Split-Screen M3 centrada y compacta** (`min-h-dvh bg-background flex items-center justify-center p-4 sm:p-6`, tarjeta `max-w-4xl` en Login y `max-w-5xl` en Registro con `bg-surface rounded-3xl border border-outline-variant/60 shadow-floating grid grid-cols-1 md:grid-cols-12`):
  - **Columna visual (`md:col-span-5`):** conserva la fotografía oficial de la Basílica de Chiquinquirá tanto en **Login** como en **Registro**, sin `mix-blend-overlay`, con un scrim degradado oscuro (`from-[#0b192e]/92 via-[#10284c]/55 to-[#0b192e]/30`) que garantiza contraste blanco > 7:1 para el logo de Trout, titular y contexto institucional.
  - **Columna de formulario (`md:col-span-7`):** fondo sólido `bg-surface`, `AuthQuickPreferences` en esquina superior derecha fuera del grid, inputs compactos con iconos alineados y botón principal `bg-primary text-on-primary rounded-xl` coherente con el interior del sistema en ambos flujos.
- **Buenas prácticas obligatorias de formularios:**
  - `autocomplete="username"` + `spellcheck="false"` en correo, `current-password` en Login y `new-password` en Registro, `given-name` / `family-name` / `tel` en Registro.
  - Botón accesible para mostrar/ocultar contraseña (`aria-pressed`, `aria-label`).
  - Estado de carga explícito durante el envío (evita envíos duplicados).
  - En Login, **conservar el correo ingresado** si ocurre un error de autenticación (limpiando únicamente la contraseña).
  - En Registro, mostrar requisitos de contraseña evaluados en tiempo real y barra de fortaleza semántica enlazada con `aria-describedby`.

---

## 7. Cierre de sesión seguro

Ninguna acción de **Cerrar sesión** o **Salir** (Sidebar, BottomNav móvil o Modal de Perfil) ejecuta `AuthService.logout()` directamente. Todas abren `LogoutConfirmService.open()`, que presenta `AppLogoutConfirmModal` (`<dialog>` nativo sobrio con advertencia clara, correo de la sesión activa, `Cancelar` con `autofocus` y confirmación explícita en `bg-status-critical`).

---

## 8. Componentes compartidos (`src/app/shared`)

- `LogoutConfirmModal` + `LogoutConfirmService`: confirmación modal unificada de cierre de sesión.
- `SkeletonLoader`: esqueletos geométricos con animación `.svp-skeleton` (`svpShimmer` respetando `prefers-reduced-motion`) para alertas 3×3, feed, detalle de noticia, inicio, mapa epidemiológico y red neuronal.
- `AlertCard`: variantes `banner` (alertas destacadas superiores) y `compact`, alineadas a `alert-styles.map.ts`.
- `KpiCard`: métricas M3 con icono en contenedor tonal, valor `tabular-nums` y línea de tendencia.
- `ChartCard`: contenedor uniforme para gráficas Chart.js (`rounded-2xl border border-outline-variant/45 bg-surface shadow-card`).
- `StatusBadge`: badge tonal accesible con icono `aria-hidden="true"` y estilos centralizados.
- `dialog.utils.ts`: helpers `openNativeDialog`, `closeNativeDialog` e `isPointerOutsideDialog` para compatibilidad SSR, Chromium, Firefox, Safari y Vitest/jsdom.

---

## 9. Patrones especializados por módulo

- **Alertas no destacadas:** cuadrícula compacta **3×3 en desktop** (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5`) con tarjetas densas (`p-3.5 rounded-xl`), borde lateral semántico y acciones directas sin scroll horizontal.
- **Sidebar y navegación fluida:** indicador activo deslizante `.sidebar-active-pill` controlado por `--active-index` (`transform: translateY`), transiciones de compositor (`cubic-bezier(0.22, 1, 0.36, 1)`) y barra superior `.svp-topbar` durante transiciones de ruta.
- **Mapas epidemiológicos (`Leaflet` + `leaflet.heat`):** tiles OpenStreetMap estándar (sin API key), marcadores compactos (`size-2.5`–`size-3.5` centrados con `divIcon`), toggles por capa (`LayerGroup` + `heatLayer`), guarda de dimensiones antes de renderizar `heatLayer` para evitar el error Canvas 2D `getImageData` con tamaño `0` y popups estilizados con tokens M3.
- **Red neuronal y tendencias (`Chart.js`):** gráficas interactivas con `ng2-charts` + `chartjs-plugin-annotation` (curva predictiva + banda IC 95% + pesos de variables), reactivas a patología, granularidad y tema.
- **Tour interactivo dinámico (`driver.js` + `#demo`):** `DemoTourService` se inicializa globalmente en `app.config.ts` y detecta el fragmento `#demo` en cualquier ruta (incluyendo `hashchange` entre vistas autenticadas y públicas) o pulsando **"Guía rápida"** / **"Guía interactiva"** en la barra superior. Resuelve dinámicamente solo los nodos visibles en el DOM actual con atributos `data-tour` y aplica el tema Material 3 `.trout-driver-popover` (`src/styles/driver-m3.css`) en Claro, Oscuro y Alto Contraste.

---

## 10. Checklist de auditoría para nuevas vistas

- [ ] Usa tokens CSS semánticos (`surface*`, `on-surface*`, `status-*`, `outline-variant`), cero colores Tailwind fijos (`emerald-*`, `red-*`, `gray-*`).
- [ ] Tiene un único `<h1>` y jerarquía lógica de encabezados sin saltos.
- [ ] Filtros ocultos por defecto (`false`) tras botón `.filters` con `aria-expanded` y contador.
- [ ] Cualquier modal usa `<dialog>` nativo + `.m3-modal-dialog` (`rounded-xl`, borde `outline-variant/60`, superficie sólida, sin `backdrop-blur`).
- [ ] Iconos decorativos llevan `aria-hidden="true"`, botones de solo icono llevan `aria-label` y todo toggle usa `aria-pressed`.
- [ ] Verificado visualmente en Claro, Oscuro y Alto Contraste.
