// game.js — Arkanoid MVP (spec 01). Implementación por pasos.

const canvas = document.getElementById( 'game' );
const ctx = canvas.getContext( '2d' );

const W = canvas.width;
const H = canvas.height;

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

// Layout del muro: 6 filas × 10 columnas, un color por fila.
const BRICK_W = 32;
const BRICK_H = 16;
const BRICK_COLS = 10;
const BRICK_ROWS = 6;
const BRICK_ROW_COLORS = [ 'red', 'hotpink', 'magenta', 'cyan', 'green', 'yellow' ];
const WALL_OFFSET_X = ( W - BRICK_COLS * BRICK_W ) / 2;   // centrado: (800-320)/2 = 240
const WALL_OFFSET_Y = 60;

// Muro: array plano de ladrillos vivos.
const bricks = [];

// Explosiones activas (animación al romper).
const explosions = [];

// Assets de audio precargados (spec 02).
const sounds = {
  bounce: new Audio( 'assets/sounds/ball-bounce.mp3' ),
  break:  new Audio( 'assets/sounds/break-sound.mp3' ),
};

// Reproduce un sonido desde el inicio, permitiendo golpes encadenados.
function playSound( name ) {
  const a = sounds[ name ];
  a.currentTime = 0;
  a.play().catch( () => {} );   // ignora rechazo por autoplay bloqueado
}

function buildWall() {
  bricks.length = 0;
  for ( let row = 0; row < BRICK_ROWS; row++ ) {
    for ( let col = 0; col < BRICK_COLS; col++ ) {
      bricks.push( {
        x: WALL_OFFSET_X + col * BRICK_W,
        y: WALL_OFFSET_Y + row * BRICK_H,
        w: BRICK_W,
        h: BRICK_H,
        color: BRICK_ROW_COLORS[ row ],
        alive: true,
      } );
    }
  }
}

// Teclas de dirección activas.
const keys = { left: false, right: false };

// Pega la bola al centro superior del paddle.
function stickBall() {
  ball.x = paddle.x + paddle.w / 2 - ball.w / 2;
  ball.y = paddle.y - ball.h;
}

function clampPaddle() {
  if ( paddle.x < 0 ) paddle.x = 0;
  if ( paddle.x > W - paddle.w ) paddle.x = W - paddle.w;
}

// Lanza la bola desde el paddle: 'ready' → 'playing'.
function launchBall() {
  if ( state.phase !== 'ready' ) return;
  ball.stuck = false;
  state.phase = 'playing';
}

// Reinicia la partida completa: score, vidas, muro y bola.
function resetGame() {
  state.phase = 'ready';
  state.score = 0;
  state.lives = 3;
  ball.stuck = true;
  ball.vx = 4;
  ball.vy = -4;
  explosions.length = 0;
  buildWall();
  stickBall();
}

// Alterna 'playing' ↔ 'paused'.
function togglePause() {
  if ( state.phase === 'playing' ) state.phase = 'paused';
  else if ( state.phase === 'paused' ) state.phase = 'playing';
}

// Ratón: centra el paddle en el cursor, corrigiendo el escalado CSS.
canvas.addEventListener( 'mousemove', ( e ) => {
  const rect = canvas.getBoundingClientRect();
  const mx = ( e.clientX - rect.left ) * ( W / rect.width );
  paddle.x = mx - paddle.w / 2;
  clampPaddle();
} );

canvas.addEventListener( 'click', launchBall );

document.addEventListener( 'keydown', ( e ) => {
  if ( e.key === 'ArrowLeft' ) keys.left = true;
  if ( e.key === 'ArrowRight' ) keys.right = true;

  if ( e.key === 'Escape' || e.key === 'p' || e.key === 'P' ) {
    togglePause();
    return;
  }

  if ( state.phase === 'gameover' || state.phase === 'win' ) {
    if ( e.key === ' ' || e.key === 'Enter' ) resetGame();
    return;
  }

  if ( e.key === ' ' ) launchBall();
} );

document.addEventListener( 'keyup', ( e ) => {
  if ( e.key === 'ArrowLeft' ) keys.left = false;
  if ( e.key === 'ArrowRight' ) keys.right = false;
} );

// Rebote simple contra muros izq, der y superior.
function bounceWalls() {
  if ( ball.x < 0 ) {
    ball.x = 0;
    ball.vx = -ball.vx;
    playSound( 'bounce' );
  }
  if ( ball.x + ball.w > W ) {
    ball.x = W - ball.w;
    ball.vx = -ball.vx;
    playSound( 'bounce' );
  }
  if ( ball.y < 0 ) {
    ball.y = 0;
    ball.vy = -ball.vy;
    playSound( 'bounce' );
  }
}

// AABB entre dos rects { x, y, w, h }.
function overlaps( a, b ) {
  return a.x < b.x + b.w && a.x + a.w > b.x &&
        a.y < b.y + b.h && a.y + a.h > b.y;
}

// Rebote simple contra el paddle (solo si la bola baja).
function bouncePaddle() {
  if ( ball.vy > 0 && overlaps( ball, paddle ) ) {
    ball.y = paddle.y - ball.h;
    ball.vy = -ball.vy;
    playSound( 'bounce' );
  }
}

// Colisión con ladrillos: resuelve solo el primero detectado (riesgo doble-inversión).
function bounceBricks() {
  for ( const b of bricks ) {
    if ( !b.alive ) continue;
    if ( overlaps( ball, b ) ) {
      b.alive = false;
      ball.vy = -ball.vy;
      state.score += 10;
      playSound( 'break' );
      explosions.push( { x: b.x, y: b.y, color: b.color, start: performance.now() } );
      return;
    }
  }
}

// Bola perdida: resta vida y vuelve a 'ready', o 'gameover' si no quedan.
function loseLife() {
  state.lives--;
  if ( state.lives <= 0 ) {
    state.phase = 'gameover';
    ball.stuck = true;
    return;
  }
  ball.stuck = true;
  ball.vx = 4;
  ball.vy = -4;
  state.phase = 'ready';
  stickBall();
}

// Elimina explosiones cuya animación ya terminó.
function updateExplosions( now ) {
  for ( let i = explosions.length - 1; i >= 0; i-- ) {
    if ( now - explosions[ i ].start >= EXPLOSION_DURATION ) {
      explosions.splice( i, 1 );
    }
  }
}

function update() {
  updateExplosions( performance.now() );

  if ( keys.left ) paddle.x -= paddle.speed;
  if ( keys.right ) paddle.x += paddle.speed;
  clampPaddle();

  if ( ball.stuck ) {
    stickBall();
    return;
  }

  if ( state.phase === 'playing' ) {
    ball.x += ball.vx;
    ball.y += ball.vy;
    bounceWalls();
    bouncePaddle();
    bounceBricks();

    if ( ball.y > H ) loseLife();
    else if ( bricks.every( b => !b.alive ) ) state.phase = 'win';
  }
}

function render() {
  ctx.clearRect( 0, 0, W, H );
  for ( const b of bricks ) {
    if ( b.alive ) drawSprite( ctx, 'block_' + b.color, b.x, b.y, b.w, b.h );
  }
  drawSprite( ctx, 'paddle', paddle.x, paddle.y, paddle.w, paddle.h );
  drawSprite( ctx, 'ball', ball.x, ball.y, ball.w, ball.h );

  const now = performance.now();
  for ( const ex of explosions ) {
    const frames = EXPLOSION_FRAMES[ ex.color ];
    const step = EXPLOSION_DURATION / frames.length;   // 150ms / 4 = 37.5ms
    let idx = Math.floor( ( now - ex.start ) / step );
    if ( idx >= frames.length ) idx = frames.length - 1;
    drawFrame( ctx, frames[ idx ], ex.x, ex.y, BRICK_W, BRICK_H );
  }

  drawHUD();

  if ( state.phase === 'paused' ) drawOverlay( 'PAUSA', 'Esc / P para continuar' );
  if ( state.phase === 'gameover' ) drawOverlay( 'GAME OVER', 'Espacio para reiniciar' );
  if ( state.phase === 'win' ) drawOverlay( '¡GANASTE!', 'Espacio para reiniciar' );
}

// HUD: score arriba izq, vidas arriba der.
const LIFE_ICON = 18;   // tamaño de cada bola-vida
const LIFE_GAP = 4;     // separación entre bolas
function drawHUD() {
  ctx.fillStyle = '#fff';
  ctx.font = '20px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText( 'Score: ' + state.score, 12, 28 );
  // Una bola por vida restante, alineadas a la derecha.
  for ( let i = 0; i < state.lives; i++ ) {
    const ix = W - 12 - ( i + 1 ) * ( LIFE_ICON + LIFE_GAP ) + LIFE_GAP;
    drawSprite( ctx, 'ball', ix, 12, LIFE_ICON, LIFE_ICON );
  }
}

// Overlay semitransparente con título y subtítulo centrados.
function drawOverlay( title, subtitle ) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
  ctx.fillRect( 0, 0, W, H );
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.font = '48px sans-serif';
  ctx.fillText( title, W / 2, H / 2 - 10 );
  ctx.font = '20px sans-serif';
  ctx.fillText( subtitle, W / 2, H / 2 + 30 );
  ctx.textAlign = 'left';
}

function loop() {
  update();
  render();
  requestAnimationFrame( loop );
}

loadSpritesheet( () => {
  buildWall();
  stickBall();
  loop();
} );
