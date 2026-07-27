# SPEC 02 — Sonidos de rebote y rotura

> **Estado:** Implemented
> **Depende de:** spec 01 (MVP jugable)
> **Fecha:** 2026-07-27
> **Objetivo:** Reproducir `ball-bounce.mp3` al rebotar la bola en paredes y paddle, y `break-sound.mp3` al romper un ladrillo, sin solapar ambos sonidos en el mismo golpe.

---

## Alcanceclear

**Dentro:**

- Cargar dos assets de audio existentes: `assets/sounds/ball-bounce.mp3` y `assets/sounds/break-sound.mp3`.
- Reproducir `ball-bounce` en rebote contra las 3 paredes (izq/der/arriba) y contra el paddle.
- Reproducir `break-sound` al romper un ladrillo.
- Regla anti-solape: la rotura de ladrillo suena **solo** `break-sound`, aunque la bola rebote en el ladrillo. Nunca suenan los dos en el mismo golpe.
- Reproducción con `Audio` precargado por evento, reiniciando `currentTime = 0` antes de `play()` para permitir golpes encadenados.

**Fuera de alcance (para specs futuras):**

- Control de volumen y mute (tecla `M` u otro).
- Sonidos adicionales (lanzamiento, perder vida, game over, win, pausa).
- Web Audio API / solape real de una misma muestra.
- Música de fondo.
- Persistencia de preferencias de audio.

---

## Modelo de datos

No introduce estado nuevo de juego. Solo dos objetos `Audio` a nivel de módulo en `game.js` y una función helper.

```js
// Assets de audio precargados (spec 02).
const sounds = {
  bounce: new Audio( 'assets/sounds/ball-bounce.mp3' ),
  break:  new Audio( 'assets/sounds/break-sound.mp3' ),
};

// Reproduce un sonido desde el inicio, permitiendo golpes encadenados.
function playSound( name ) {
  const a = sounds[ name ];
  a.currentTime = 0;
  a.play();
}
```

Convenciones:

- Claves de `sounds`: `bounce` y `break`.
- `currentTime = 0` antes de `play()` reinicia la muestra en golpes rápidos.
- `play()` devuelve una promesa; su rechazo (autoplay bloqueado antes del primer gesto) se ignora — ver Riesgos.

---

## Plan de implementación

1. **Precarga de audio.** Declarar el objeto `sounds` con los dos `Audio` y la función `playSound( name )` cerca del estado del módulo en `game.js`. Prueba: abrir en navegador servido por HTTP, sin errores en consola; `sounds.bounce` y `sounds.break` existen.

2. **Sonido de paredes.** Llamar `playSound( 'bounce' )` en cada rebote de `bounceWalls()` (izq, der, arriba). Prueba: la bola rebota en una pared y suena `ball-bounce`.

3. **Sonido de paddle.** Llamar `playSound( 'bounce' )` en el rebote de `bouncePaddle()`. Prueba: la bola rebota en el paddle y suena `ball-bounce`.

4. **Sonido de rotura.** Llamar `playSound( 'break' )` en `bounceBricks()` al marcar el ladrillo `alive = false`. Prueba: romper un ladrillo suena `break-sound` y **no** suena `ball-bounce`, aunque la bola rebote en el ladrillo.

5. **Verificación de encadenado.** Comprobar que varios rebotes rápidos seguidos reproducen el sonido cada vez (gracias a `currentTime = 0`). Prueba: rebotes consecutivos suenan sin quedarse mudos.

---

## Criterios de aceptación

- [ ] El juego carga sin errores en consola con los dos `Audio` precargados.
- [ ] Rebotar en la pared izquierda, derecha o superior reproduce `ball-bounce.mp3`.
- [ ] Rebotar en el paddle reproduce `ball-bounce.mp3`.
- [ ] Romper un ladrillo reproduce `break-sound.mp3`.
- [ ] Al romper un ladrillo **solo** suena `break-sound`; nunca suena también `ball-bounce` en ese golpe.
- [ ] Rebotes rápidos encadenados reproducen el sonido en cada golpe (no se quedan mudos).
- [ ] Ningún cambio altera la jugabilidad existente de la spec 01.

---

## Decisiones

- **Sí:** reproducción con `Audio` precargado y `currentTime = 0` antes de `play()`. Cero dependencias, mínimo código; suficiente para el MVP.
- **No:** Web Audio API / `AudioBuffer`. Da solape real de una misma muestra, pero más código; se difiere. Decisión del usuario (opción a).
- **Sí:** `ball-bounce` también en el paddle, no solo en paredes. Mismo tipo de rebote, más satisfactorio. Decisión del usuario.
- **Sí:** al romper ladrillo suena solo `break-sound`. Los sonidos viven en colisiones distintas (`bounceBricks` vs `bounceWalls`/`bouncePaddle`) resueltas por separado en el frame, así que no hay solape sin necesidad de candado extra. Decisión del usuario.
- **No:** control de volumen / mute en esta spec. Se difiere a otra para mantenerla mínima. Decisión del usuario.
- **No:** sonidos para lanzamiento, perder vida, game over, win o pausa. Fuera de alcance; otra spec si llegan.

---

## Riesgos

| Riesgo | Mitigación |
| ------ | ---------- |
| Autoplay bloqueado: los navegadores no reproducen audio antes de un gesto del usuario → los primeros sonidos podrían fallar. | El primer gesto (clic/espacio para lanzar la bola) desbloquea el audio antes de cualquier rebote. Ignorar el rechazo de la promesa de `play()` para no ensuciar la consola. |
| Carga por `file://`: los `.mp3` podrían no cargar sin servidor HTTP. | Servir la carpeta por HTTP (`python3 -m http.server`), ya documentado en CLAUDE.md. |
| Golpes muy rápidos con una sola instancia `Audio` cortan la muestra anterior. | Aceptado en MVP: `currentTime = 0` reinicia el sonido en cada golpe. Solape real queda para spec con Web Audio API. |
