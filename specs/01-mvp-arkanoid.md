# SPEC 01 — MVP jugable de Arkanoid

> **Estado:** Implementado
> **Depende de:** —
> **Fecha:** 2026-07-17
> **Objetivo:** Construir un Arkanoid jugable con canvas 2D, paddle, bola, muro de ladrillos, 3 vidas, score y estados de juego, sin dependencias.

---

## Alcance

**Dentro:**

- Canvas 2D fijo de 800×600.
- Paddle controlable por ratón y teclado (flechas ← / →).
- Bola con rebote simple (invertir vx/vy) contra muros, paddle y ladrillos.
- Bola pegada al paddle en `ready`; se lanza con clic o espacio.
- Muro fijo: 6 filas × 10 columnas, un color por fila (red, hotpink, magenta, cyan, green, yellow).
- Ladrillo se rompe de un golpe y reproduce la animación de explosión (`EXPLOSION_FRAMES`).
- 3 vidas. Perder la bola resta una vida y vuelve a `ready`.
- Score: +10 por ladrillo, visible en HUD (score arriba izq, vidas arriba der).
- Estados: `ready`, `playing`, `paused` (Esc/P), `gameover`, `win`.
- Render de sprites vía `assets/spritesheet.js` existente.

**Fuera de alcance (para specs futuras):**

- Sonidos (`ball-bounce.mp3`, `break-sound.mp3`) — spec propia.
- Rebote según punto de impacto en el paddle (ángulo variable).
- Power-ups.
- Múltiples niveles.
- Ladrillos multi-golpe.
- Persistencia / highscores.
- Responsive real (más allá de escalado CSS).
- Menú de inicio elaborado.

---

## Modelo de datos

Todo el estado vive en memoria dentro de `game.js`. No hay persistencia.

```js
// Estado global del juego
const state = {
  phase: 'ready',      // 'ready' | 'playing' | 'paused' | 'gameover' | 'win'
  score: 0,
  lives: 3,
};

const paddle = {
  x: 319, y: 560,      // esquina sup-izq
  w: 162, h: 14,       // tamaño sprite paddle
  speed: 7,            // px/frame con teclado
};

const ball = {
  x: 0, y: 0,          // esquina sup-izq
  w: 16, h: 16,
  vx: 4, vy: -4,       // px/frame
  stuck: true,         // pegada al paddle en 'ready'
};

// Muro: array plano de ladrillos vivos
const bricks = [/* { x, y, w: 32, h: 16, color, alive: true } */];

// Explosiones activas (animación al romper)
const explosions = [/* { x, y, color, start } (timestamp) */];
```

Convenciones:

- Coordenadas: origen arriba-izquierda.
- Velocidades en px/frame.
- Colores de ladrillo: claves de `SPRITES.blocks` (`red`, `hotpink`, `magenta`, `cyan`, `green`, `yellow`).
- Layout muro: 6 filas × 10 columnas. Ladrillos de 32×16 → 10 columnas = 320px de ancho, centrado en el canvas de 800.
- Explosión: dura `EXPLOSION_DURATION` (150ms), 4 frames de `EXPLOSION_FRAMES[color]`.

---

## Plan de implementación

1. **Esqueleto.** Crear `index.html` (canvas 800×600 + `<script>` a `assets/spritesheet.js` y `game.js`) y `styles.css` (centrar canvas, fondo). Prueba manual: abrir en navegador servido por HTTP, ver canvas vacío sin errores en consola.

2. **Bucle de render + carga de sprites.** En `game.js`: `loadSpritesheet` y arrancar `requestAnimationFrame`. Dibujar paddle y bola pegada en su posición inicial. Prueba: se ven paddle y bola estáticos.

3. **Control del paddle.** Ratón y teclado (flechas ← / →), con clamp a los bordes del canvas. Prueba: el paddle se mueve y no se sale.

4. **Muro de ladrillos.** Generar `bricks` (6×10, un color por fila, centrado) y dibujarlos. Prueba: se ve el muro completo.

5. **Lanzar y mover la bola.** Estado `ready` → `playing` con clic/espacio; integrar `vx/vy`; rebote simple contra los 3 muros (izq, der, arriba). Prueba: la bola se lanza y rebota en paredes.

6. **Colisión bola-paddle.** Rebote simple (invertir vy) al tocar el paddle. Prueba: la bola rebota en el paddle.

7. **Colisión bola-ladrillo.** Detectar impacto, marcar ladrillo `alive=false`, invertir vy, sumar +10, empujar explosión a `explosions`. Prueba: romper ladrillo suma score y muestra explosión.

8. **Animación de explosión.** Renderizar `explosions` con `drawFrame` según tiempo transcurrido; eliminar al pasar `EXPLOSION_DURATION`. Prueba: la explosión anima 4 frames y desaparece.

9. **Vidas y game over.** Bola cae bajo el canvas → `lives--`, volver a `ready`; si `lives==0` → `gameover`. Prueba: perder 3 bolas lleva a game over.

10. **Win y pausa.** Muro limpio → `win`; tecla Esc/P alterna `paused`. Overlays de texto para `gameover`, `win`, `paused` y reinicio con tecla. Prueba: limpiar el muro muestra win; Esc pausa.

11. **HUD.** Dibujar score (arriba izq) y vidas (arriba der) en cada frame. Prueba: score y vidas visibles y correctos.

---

## Criterios de aceptación

- [ ] El juego carga en el navegador sin errores en consola.
- [ ] Se ve el canvas de 800×600 con paddle, bola y muro de 6×10 ladrillos.
- [ ] El paddle se mueve con ratón y con flechas ←/→, y no se sale del canvas.
- [ ] En estado `ready` la bola está pegada al paddle y no se mueve.
- [ ] Pulsar clic o espacio lanza la bola y pasa a `playing`.
- [ ] La bola rebota en los muros izquierdo, derecho y superior.
- [ ] La bola rebota en el paddle.
- [ ] Golpear un ladrillo lo elimina, suma exactamente +10 y reproduce la animación de explosión (4 frames) que luego desaparece.
- [ ] El HUD muestra score (arriba izq) y vidas (arriba der) actualizados.
- [ ] Si la bola cae bajo el canvas, se resta una vida y vuelve a `ready`.
- [ ] Con 0 vidas aparece la pantalla `gameover`.
- [ ] Al romper todos los ladrillos aparece la pantalla `win`.
- [ ] Pulsar Esc o P alterna el estado `paused` con un overlay.

---

## Decisiones

- **Sí:** un solo `game.js`. Cero dependencias, sin build, más simple para el MVP. Modularizar (`paddle.js`, `ball.js`…) queda para otra spec.
- **Sí:** Canvas 2D. Reaprovecha `assets/spritesheet.js`, que ya trae sprites y coordenadas listas.
- **Sí:** rebote simple (invertir vx/vy) en muros, paddle y ladrillos. Menos código para el MVP.
- **No:** rebote por punto de impacto en el paddle (ángulo variable). Más jugable, pero se difiere a otra spec. Ver Riesgos por el bucle vertical.
- **Sí:** teclado solo flechas ←/→ más ratón. Descartado A/D por decisión del usuario.
- **Sí:** 3 vidas. Estándar Arkanoid, bajo costo.
- **Sí:** bola pegada en `ready`, lanzar con clic/espacio. Da control al jugador tras perder vida.
- **Sí:** explosión con sprites existentes al romper. El código ya existe (`EXPLOSION_FRAMES`, `drawFrame`), bajo costo.
- **No:** sonidos en este MVP. Los assets existen (`ball-bounce.mp3`, `break-sound.mp3`) pero se difieren a una spec propia por decisión del usuario.
- **Sí:** muro fijo 6×10 hardcodeado, un color por fila. Generación/niveles a otra spec.
- **Sí:** estado en objetos planos en memoria. Sin persistencia; highscores a otra spec.

---

## Riesgos

| Riesgo | Mitigación |
| ------ | ---------- |
| Rebote simple → bucle vertical infinito (bola sube/baja sin tocar ladrillos, partida atascada). | Aceptado en MVP. El jugador mueve el paddle para cambiar la posición de impacto. Ángulo variable se resuelve en spec futura. |
| Túnel de colisión: a alta velocidad la bola atraviesa ladrillo/paddle entre frames. | Mantener velocidad baja (vx/vy = 4 px/frame) para que el desplazamiento por frame < alto del sprite (16px). |
| Spritesheet no carga (`file://` o ruta) → canvas en blanco. | `drawSprite`/`drawFrame` ya hacen no-op sin sheet; servir por HTTP. Documentado en CLAUDE.md. |
| Múltiples colisiones ladrillo en un frame → doble inversión de vy se cancela. | Resolver una sola colisión por frame (la primera detectada) e invertir vy una vez. |

---

## Lo que **no** entra en esta spec

- Sonidos.
- Rebote con ángulo variable en el paddle.
- Power-ups.
- Múltiples niveles.
- Ladrillos multi-golpe.
- Persistencia / highscores.
- Responsive real.
- Menú de inicio elaborado.

Cada uno, si llega, va en su propia spec.
