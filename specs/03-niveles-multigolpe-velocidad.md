# SPEC 03 — Niveles con ladrillos multigolpe y velocidad creciente

> **Estado:** Implementado
> **Depende de:** spec 01 (MVP jugable), spec 02 (sonidos)
> **Fecha:** 2026-07-27
> **Objetivo:** Añadir 4 niveles hardcodeados con ladrillos de hasta 3 golpes (feedback de daño por oscurecido) y velocidad de bola que sube por nivel, encadenando nivel→nivel hasta `win` final.

---

## Alcance

**Dentro:**

- 4 niveles hardcodeados en `game.js` (array `LEVELS`), cada uno un layout 6×10.
- Ladrillos multigolpe: cada ladrillo tiene `hits` de 1 a 3. Cada golpe resta 1; se rompe (con explosión) al llegar a 0.
- Feedback visual de daño: mismo sprite del color, oscurecido de forma proporcional al daño recibido.
- Score: **+10 por cada golpe** a un ladrillo (un ladrillo de 3 golpes da 30 en total).
- Velocidad de bola creciente **por nivel**: +0.5 px/frame por nivel sobre la base de spec 01 (L1=4, L2=4.5, L3=5, L4=5.5).
- Progresión: limpiar el muro → **siguiente nivel**; tras el **último** nivel → `win`.
- Entre niveles: paddle y bola se reinician a posición inicial; **vidas y score se conservan**.

**Fuera de alcance (para specs futuras):**

- Ladrillos indestructibles (nunca se rompen).
- Persistencia del nivel alcanzado / highscores.
- Layouts generados o cargados desde JSON externo.
- Velocidad progresiva dentro de un mismo nivel (por golpes/tiempo).
- Feedback de daño con sprites de grieta dedicados (aquí solo oscurecido).
- Selector de nivel / menú.

---

## Modelo de datos

Extiende el estado en memoria de `game.js`. Sin persistencia.

**Nuevo campo de estado: nivel actual.**

```js
const state = {
  phase: 'ready',
  score: 0,
  lives: 3,
  level: 0,            // índice en LEVELS (0..3)
};
```

**Ladrillo: gana `hits` (restante) y `maxHits` (para calcular oscurecido).**

```js
// bricks[]: { x, y, w: 32, h: 16, color, hits, maxHits, alive: true }
```

**Definición de niveles: array `LEVELS`, cada nivel = 6 filas × 10 celdas.**
Cada celda es `null` (hueco) o `[ color, hits ]`.

```js
// Nivel = 6 filas de 10 celdas. null = sin ladrillo.
const LEVELS = [
  // Nivel 1 — todos 1 golpe (como spec 01)
  [
    [ 'red','red','red','red','red','red','red','red','red','red' ].map( c => [ c, 1 ] ),
    // ...5 filas más, un color por fila
  ],
  // Niveles 2-4 — mezcla de hits 1..3 y huecos, dificultad creciente
];
```

*(El contenido exacto de las 4 matrices se concreta al implementar; la estructura es esta.)*

**Velocidad por nivel** (derivada, no almacenada):

```js
const BASE_SPEED = 4;                 // spec 01
const speed = BASE_SPEED + state.level * 0.5;   // L1=4 … L4=5.5
// al (re)lanzar la bola: vx = ±speed, vy = -speed
```

**Oscurecido por daño** (render):

```js
const MAX_DARK = 0.55;                // opacidad máx del velo negro
const dark = ( brick.maxHits - brick.hits ) / brick.maxHits * MAX_DARK;
// dibujar sprite del color y luego fillRect negro con alpha = dark sobre el ladrillo
```

Convenciones:

- `LEVELS.length === 4`. `state.level` va de 0 a 3.
- Un ladrillo con `hits === maxHits` no lleva velo (daño 0).
- Colores: claves de `SPRITES.blocks` ya existentes.

---

## Plan de implementación

1. **Datos de niveles.** Añadir `LEVELS` (4 layouts 6×10) y `state.level = 0` en `game.js`. Prueba: `LEVELS.length === 4`, sin errores en consola.

2. **Generar muro desde nivel.** Reemplazar el muro fijo de spec 01 por una función `buildLevel( n )` que crea `bricks` desde `LEVELS[n]`, poniendo `hits`/`maxHits` por celda y saltando `null`. Prueba: arranca en nivel 1 y se ve su layout.

3. **Ladrillo multigolpe.** En la colisión bola-ladrillo: `hits--`, invertir vy, **+10 al score**. Solo si `hits === 0` → `alive = false` + explosión. Prueba: un ladrillo de 3 golpes necesita 3 impactos; el score sube +10 por golpe.

4. **Feedback de oscurecido.** Al dibujar cada ladrillo, tras el sprite pintar un velo negro con alpha `= (maxHits-hits)/maxHits * MAX_DARK`. Prueba: un ladrillo de 3 golpes se ve progresivamente más oscuro tras cada impacto.

5. **Velocidad por nivel.** Al lanzar la bola usar `speed = BASE_SPEED + state.level*0.5` para `vx/vy`. Prueba: la bola arranca más rápida en niveles superiores.

6. **Progresión de nivel.** Muro limpio y `state.level < 3` → `level++`, `buildLevel`, reiniciar paddle y bola (pegada, `ready`), **conservar vidas y score**. Prueba: limpiar el nivel 1 carga el nivel 2 sin perder score/vidas.

7. **Win final.** Muro limpio y `state.level === 3` → `win`. Prueba: limpiar el nivel 4 muestra la pantalla `win`.

8. **Reinicio de partida.** Al reiniciar tras `gameover`/`win`, volver a `level = 0`, score 0, vidas 3. Prueba: reiniciar arranca en nivel 1 desde cero.

---

## Criterios de aceptación

- [x] El juego carga sin errores en consola y `LEVELS` tiene 4 niveles.
- [x] La partida arranca en el nivel 1 con su layout hardcodeado.
- [x] Un ladrillo de 3 golpes requiere 3 impactos para romperse; uno de 1 golpe se rompe al primero.
- [x] Cada golpe a un ladrillo suma exactamente +10 (un ladrillo de 3 golpes acumula 30).
- [x] El ladrillo se ve progresivamente más oscuro tras cada impacto y solo explota al último golpe.
- [x] La bola arranca más rápida en cada nivel superior (L1=4 … L4=5.5 px/frame).
- [x] Limpiar el muro con `level < 3` carga el siguiente nivel, reinicia paddle y bola, y **conserva vidas y score**.
- [x] Limpiar el nivel 4 muestra la pantalla `win`.
- [x] Reiniciar tras `gameover` o `win` vuelve al nivel 1 con score 0 y 3 vidas.
- [x] La explosión, el HUD y los sonidos de spec 01/02 siguen funcionando sin cambios de jugabilidad.

---

## Decisiones

- **Sí:** 4 niveles hardcodeados en un array `LEVELS`. Cero dependencias, sin build, coherente con el MVP. Generación/JSON externo a otra spec. Decisión del usuario.
- **Sí:** ladrillos de hasta 3 golpes con campo `hits`/`maxHits`. Cubre la variedad de dificultad sin sobrediseñar.
- **Sí:** feedback de daño por **oscurecido** (velo negro con alpha) sobre el mismo sprite. La spritesheet solo trae 1 sprite por color; oscurecer es barato y no necesita assets nuevos. Decisión del usuario.
- **No:** sprites de grieta dedicados. Requerirían assets nuevos; se difiere.
- **Sí:** score **+10 por cada golpe**, no solo al romper. Recompensa el progreso en ladrillos duros. Decisión del usuario.
- **Sí:** velocidad **por nivel** (+0.5 px/frame), no progresiva dentro del nivel. Más simple y predecible; mantiene el margen anti-tunneling. Decisión del usuario.
- **Sí:** entre niveles se conservan vidas y score; paddle y bola se reinician. Continuidad de partida estilo Arkanoid. Decisión del usuario.
- **No:** ladrillos indestructibles y persistencia de nivel. Fuera de alcance; cada uno a su spec. Decisión del usuario.

---

## Riesgos

| Riesgo | Mitigación |
| ------ | ---------- |
| Velocidad creciente acerca al tunneling: la bola atraviesa ladrillo/paddle entre frames. | Tope en L4 = 5.5 px/frame, aún < 16px (alto del sprite). No subir el escalón sin revisar la colisión. |
| Detección de "muro limpio" cuenta ladrillos con `alive`, no huecos `null`, ni ladrillos con `hits>0`. | `buildLevel` no crea ladrillo para celdas `null`; el muro está limpio cuando no queda ningún `alive`. |
| Doble colisión de ladrillo en un frame resta 2 `hits` o cancela la inversión de vy. | Resolver una sola colisión por frame (la primera detectada), igual que spec 01. |
| Cambio de nivel dispara explosión/sonido residual o deja la bola en movimiento. | Al pasar de nivel, reiniciar bola pegada en `ready` y limpiar `explosions` activas. |
| Transición al `win` final se confunde con avance de nivel. | Comprobar `state.level === 3` (último índice) antes de decidir `win` vs `level++`. |
