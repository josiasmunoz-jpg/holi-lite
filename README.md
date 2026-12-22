# Escuadrón Albatros

Juego de aviones en pixel art para PC. Seis mapas, tres jefes, tres aviones y mejoras.

## Jugar
Abre `index.html` en el navegador, o baja la versión de Windows desde la pestaña Actions
(última ejecución de "Juego para Windows", archivo `EscuadronAlbatros-Windows`).

| | Teclado y mouse | Mando |
|---|---|---|
| Volar | Mouse, WASD o flechas | Palanca |
| Especial | Espacio o clic derecho | A |
| Tonel | Shift o clic izquierdo | B |
| Pausa | Esc | Start |

## Desarrollo
- `arte.js`: sprites, explosiones y mapas, todo generado por código.
- `juego.js`: reglas, controles, dibujo, sonido y menús.
- `escritorio/`: ventana de Windows (Electron).
- `npm install` y `npm start` lo abren como aplicación; `npm run windows` arma el .exe en `dist/`.
- `npm run probar` lo juega solo y revisa errores y dificultad (necesita Playwright).
