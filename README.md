# 🧱 Arkanoid

![version](https://img.shields.io/badge/version-1.0.0-blue)
![JavaScript](https://img.shields.io/badge/JavaScript-vanilla-f7df1e?logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-canvas-e34f26?logo=html5&logoColor=white)

Un clon de Arkanoid/Breakout jugable, construido con HTML, CSS y JavaScript puro — **cero dependencias**, sin build ni framework.

## 🎮 El juego

Rompe todos los ladrillos del muro con la bola sin dejarla caer. Mueves el paddle en la base de la pantalla para hacerla rebotar. Tienes 3 vidas.

## 🕹️ Controles

| Acción            | Control                     |
| ----------------- | --------------------------- |
| Mover el paddle   | Ratón o flechas `←` / `→`   |
| Lanzar la bola    | Clic o `Espacio`            |
| Pausar / reanudar | `Esc` o `P`                 |
| Reiniciar partida | `Espacio` (en game over/win)|

## 📏 Reglas

- El muro tiene 6 filas × 10 columnas de ladrillos, un color por fila.
- Cada ladrillo se rompe de un golpe y suma **+10** al score.
- Rebote simple contra muros, paddle y ladrillos.
- Si la bola cae bajo la pantalla, pierdes una vida y la bola vuelve pegada al paddle.
- Con **0 vidas** → *Game Over*.
- Al romper **todos** los ladrillos → *¡Ganaste!*.
- El HUD muestra el score (arriba izquierda) y las vidas (arriba derecha).

## 🛠️ Tecnologías

- **HTML5 Canvas** — render 2D del juego.
- **JavaScript (vanilla)** — lógica, bucle `requestAnimationFrame`, colisiones.
- **CSS** — centrado y estilo del canvas.
- **Spritesheet PNG** — sprites de paddle, bola, ladrillos y explosiones.

Sin npm, sin bundler, sin framework.

## ▶️ Cómo ejecutar

No hay build. Sírvelo por HTTP para que cargue el spritesheet (evita `file://`):

```bash
python3 -m http.server
```

Luego abre `http://localhost:8000`.

## 📐 Desarrollo guiado por spec (SDD)

El trabajo sigue un flujo **Spec-Driven Development** de dos comandos:

- **`/spec`** — diseña la spec mediante preguntas y la escribe en `specs/NN-slug.md` en estado `Draft`. No escribe código.
- **`/spec-impl`** — implementa una spec ya `Aprobada`, paso a paso, en la rama `spec-NN-slug`, pausando tras cada paso para revisar el diff.

Reglas clave: una spec solo pasa a `Aprobado` por edición humana; se numeran en orden (`01-`, `02-`…); el código de una feature nunca se escribe fuera de este flujo. Este MVP salió de [`specs/01-mvp-arkanoid.md`](specs/01-mvp-arkanoid.md).
