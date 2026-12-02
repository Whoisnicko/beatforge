# BEATFORGE — Your Music, Your Challenge

Estado: prototipo jugable v0.1. Fecha: 2026-12-01. Nombre provisional.

## Visión
Juego web de ritmo que convierte automáticamente una canción elegida por el jugador en un desafío sincronizado con su estructura musical. No requiere niveles diseñados manualmente para cada canción.

## Motor propuesto
1. Importar audio local autorizado (MP3/WAV) y decodificarlo mediante Web Audio API.
2. Detectar pulsos, tempo, ataques sonoros, intensidad y secciones; estimar confianza de detección.
3. Generar un mapa de notas reproducible con reglas de dificultad, densidad y patrones jugables.
4. Sincronizar eventos y renderizado con el reloj de audio; calibrar latencia de entrada.
5. Evaluar precisión, combo y puntuación; permitir repetir una canción.

## Prototipo sugerido
Cuatro carriles, teclado y diseño adaptable; tres dificultades; 3 pistas autorizadas de prueba; análisis local sin subir audio. No requiere IA generativa ni servidor para el primer prototipo.

## Spotify: bloqueo
La política de Spotify prohíbe aplicaciones de videojuegos, análisis de contenido y sincronización audiovisual. El acceso a Audio Analysis y Audio Features para nuevos casos de uso también fue restringido el 27/11/2024. No integrar Spotify sin autorización expresa y derechos necesarios. Alternativa inicial: archivos locales de uso autorizado y catálogo con licencias compatibles.

Fuentes: https://developer.spotify.com/policy ; https://developer.spotify.com/blog/2024-11-27-changes-to-the-web-api

## Decisiones pendientes
Estilo visual, mecánica definitiva (carriles, nave o combate), fuentes musicales autorizadas, plataformas y alcance comercial. 

## Slice v0.1 — 2 de diciembre de 2026
- Archivo autónomo: BEATFORGE-slice.html. Canvas 2D de tres carriles, audio original sintetizado de 34 s, importación local, detección simple de transitorios, puntuación, maná, esquive y jefe.
- Cuatro etapas por porcentaje de duración, no por reconocimiento real de estribillos. Patrón de carriles determinista.
- Voz experimental mediante SpeechRecognition (puede usar servicio remoto); alternativa Q.
- QA automatizado Chromium: 64 eventos en demo, ataque y salida; WAV sintético 8 s: 14 eventos, final y jefe derrotado; ancho 390 px sin desbordamiento, sin errores JS. No validado micrófono real ni repertorio musical amplio.
- Próximo paso: playtest humano, calibración y análisis musical más robusto.

## Publicación
- Repositorio: https://github.com/Whoisnicko/beatforge
- Rama de producción: main. Fuente: public/index.html (mismo HTML v0.1).
- Cloudflare: configuración de assets estáticos incluida; producción en https://beatforge.nickuz.workers.dev, confirmada por el usuario.

## v0.2 — Dynamic Gameplay (2026-12-02)
Playtest v0.1: diversión 6/10, sincronización 9/10, jugabilidad 7/10, potencial 7/10. Se conserva modo clásico seleccionable; híbrido por defecto. Rhythm Rush → Rhythm Survival al ~48% de la canción (en un pulso detectado), vida/maná/puntos compartidos. Flechas principales, espacio ataque, abajo bloqueo, arriba esquive, Q magia. Arena libre: mouse, clic dash, ataques por pulsación, XP y mejora automática, flechas alternativas. Demo con 108/132/156/120 BPM; archivos importados sin cambiar tempo. No reconoce aún estructura musical real: transición por tiempo aproximado y pulsos. Micrófono pendiente de validación real. QA: revisión de código y verificación de archivos publicados; playtest de navegador pendiente. URL: https://beatforge.nickuz.workers.dev.

## v0.3 — Responsive viewport (2026-12-02)
- Elimina ancho fijo de 1000px. En escritorio ancho usa HUD y controles laterales; en ventanas pequeñas se apilan.
- Canvas escalado proporcionalmente al espacio real, coordenadas lógicas 900×470 intactas; render de alta densidad (DPR hasta 3). Botón de pantalla completa, alternativa F11. El cálculo de mouse existente sigue usando el rectángulo visual del canvas.
- Sin cambios al análisis musical ni a las mecánicas de v0.2; hybrid.js se conserva.
- QA local Chromium en maqueta equivalente de layout basada en el HTML v0.1 y estructura v0.2: 11 configuraciones de viewport/DPR (390×844 a 3840×2160), proporción conservada, sin desbordamiento horizontal ni vertical en escritorio ni errores JS, resize durante reproducción clásica correcto. Canvas a 1920×1080: 1606×839; 2560×1440: 2246×1173; 3440×1440: 2510×1311. Pendiente verificar juego híbrido completo, pantalla completa real y despliegue en Cloudflare.
- Playtest: repetir checklist v0.2, agregar resize, resolución, puntero, fullscreen. Producción: https://beatforge.nickuz.workers.dev.

## v0.4 — Four Worlds (2026-12-02)
Playtest v0.3: diversión 7/10, sincronización 8/10, jugabilidad 7/10, potencial 7/10, pantalla 7/10; ítems individuales sin validar. Aventura de 4 mundos: Rush, Survival, Pulse Shooter y Hollow King. Tutorial interactivo sin daño (escudo 400 ms, esquive 260 ms), efectos diferentes, evolución Chispa/Lanza doble/Nova/Orbital. Shooter con disparo en pulsos y ráfaga por clic; jefe final con golpes cercanos al pulso y ondas. Salud, maná y puntuación compartidos; nivel aumenta disparos y daño final. Cambios de escena cerca del 26/52/76% sobre pulsaciones detectadas; no reconocimiento estructural real. Demo extendida con cuatro tempos; archivos locales sin alteración. Mantiene clásico y modo híbrido anterior; responsive sin cambios. QA: comprobación de archivos y sintaxis: passed; falta playtest real de navegador, voz y Cloudflare. Producción: https://beatforge.nickuz.workers.dev.

- QA adicional: ejecutados los tres modos y ambos pasos del tutorial con reloj y DOM simulados, generando y analizando audio de demo real en memoria. Aventura: 76 s, 166 transitorios detectados, cuatro capítulos y jefe vencido con entradas automatizadas y protección artificial de vida para cubrir todo el recorrido. No equivale a playtest de navegador ni prueba de balance. Ajuste posterior: umbral de XP creciente, contador acumulativo de bajas, señales defensivas separadas y resumen de aventura.

## v0.5 — Rhythm Overdrive (2026-12-02)
- Playtest v0.4: diversión 7, sincronización 8, jugabilidad 7, potencial 7, pantalla 7; prefiere Rush y fluidez Survival. Nuevo modo aislado por defecto; Four Worlds, Híbrido y Clásico conservados. Módulos anteriores sin cambios. Cuatro clases seleccionables: espadas orbitales con contacto, rayos encadenados, vórtices con atracción y ondas expansivas. Rush: triple perfecto, parry exacto, esquive, contraataque, jefe con vida persistente. Carga por desempeño y E activa arena al próximo pulso; si no se activa, refuerzo al ~40% sobre un pulso; regreso por cantidad de pulsos/tiempo, manteniendo nivel y mejoras. Arena: mouse/dash, ataques por pulsos o contacto, XP y elección de tres mejoras de un pool; plazo 6 s con elección por defecto, música no se pausa. Demo nueva de tempo variable y audio local intacto. Q y voz experimental existentes. HUD de clase y barra Overdrive. QA de sintaxis y simulación aislada de los cuatro arquetipos, activación asistida y tres modos anteriores, con entradas programadas y piso artificial de HP para recorrer todo el mapa; no es QA de navegador, audio audible ni balance. Resultado de simulación: {"blade":{"events":152,"duration":72,"ascensions":5,"parries":7,"perfect":23,"kills":93,"level":15,"upgrades":14,"bossHP":0,"hpFloor":72},"thunder":{"events":152,"duration":72,"ascensions":5,"parries":7,"perfect":23,"kills":110,"level":14,"upgrades":13,"bossHP":0,"hpFloor":93},"void":{"events":152,"duration":72,"ascensions":5,"parries":7,"perfect":23,"kills":110,"level":14,"upgrades":13,"bossHP":0,"hpFloor":88},"guardian":{"events":152,"duration":72,"ascensions":5,"parries":7,"perfect":23,"kills":105,"level":14,"upgrades":13,"bossHP":0,"hpFloor":93},"assisted":{"events":152,"duration":72,"ascensions":1,"parries":0,"perfect":0,"kills":20,"level":6,"upgrades":5,"bossHP":185,"hpFloor":27},"adventure":{"events":166,"chapters":[1,2,3,4]},"hybrid":{"events":84,"chapters":[2]},"classic":{"events":64,"chapters":[]}}. Producción https://beatforge.nickuz.workers.dev.

- Ajuste posterior v0.5: energía solo durante Rush, regreso con 10% y al menos 4 s antes de reactivar; XP 5 + 2 por nivel previo; protección visible durante toda la ventana. Segunda simulación con las cuatro clases sin piso artificial de HP en ejecución manual; asistencia con piso de HP para recorrer la canción. Resultados: {"blade":{"events":152,"duration":72,"ascensions":4,"returns":4,"parries":6,"perfect":45,"kills":73,"level":11,"upgrades":10,"bossHP":0,"hpFloor":93,"hp":93},"thunder":{"events":152,"duration":72,"ascensions":4,"returns":4,"parries":6,"perfect":45,"kills":84,"level":10,"upgrades":9,"bossHP":0,"hpFloor":100,"hp":100},"void":{"events":152,"duration":72,"ascensions":4,"returns":4,"parries":6,"perfect":45,"kills":88,"level":10,"upgrades":9,"bossHP":0,"hpFloor":93,"hp":100},"guardian":{"events":152,"duration":72,"ascensions":4,"returns":4,"parries":6,"perfect":45,"kills":84,"level":10,"upgrades":9,"bossHP":0,"hpFloor":100,"hp":100},"assisted":{"events":152,"duration":72,"ascensions":1,"returns":1,"parries":0,"perfect":0,"kills":20,"level":5,"upgrades":4,"bossHP":185,"hpFloor":27,"hp":35}}. No valida balance humano, micrófono ni navegador real.

- Cierre v0.5: enemigos rápidos con velocidad oscilante, tanques y lanzadores que conservan distancia y telegrafían proyectiles; se retiran hooks de diagnóstico del juego publicado (solo en copia de pruebas). Simulación final con cuatro clases y sin HP artificial: {"blade":{"ascensions":4,"parries":6,"level":10,"upgrades":9,"kills":68,"hp":84,"bossHP":0,"caster":true,"shot":true},"thunder":{"ascensions":4,"parries":6,"level":10,"upgrades":9,"kills":79,"hp":100,"bossHP":0,"caster":true,"shot":true},"void":{"ascensions":4,"parries":6,"level":10,"upgrades":9,"kills":86,"hp":100,"bossHP":0,"caster":true,"shot":false},"guardian":{"ascensions":4,"parries":6,"level":10,"upgrades":9,"kills":84,"hp":100,"bossHP":0,"caster":true,"shot":false}}.

## v0.6 — Arcade Hub (2026-12-02)
Feedback v0.5: demasiada complejidad, pocas fases percibidas, pide variedad y menú para elegir juego. Cambio de dirección: colección de cinco minijuegos independientes con menú, instrucciones, controles propios, tres dificultades, récord local por juego/dificultad, repetir/volver, responsive. Rhythm Rush, Beat Survivors, Pulse Squadron, Bass Runner, Orbit Shift. Tres demos originales de tempo variable, con mapa conocido; audio importado usa detector existente de transitorios adaptado (mínimo 270 ms). Los cinco comparten reloj Web Audio y fuente local. No se fuerza cambio de género. Legacy v0.5 se conserva en public/legacy.html (solo añade enlace de vuelta), módulos anteriores intactos, disponible desde menú. QA: sintaxis y simulación de lógica/DOM/canvas con entradas automatizadas, no navegador real ni escucha; resultado {"rush":{"events":80,"score":15358,"good":80,"miss":0,"kills":0,"level":1,"hp":100},"survival":{"events":80,"score":9555,"good":60,"miss":0,"kills":60,"level":7,"hp":100},"shooter":{"events":80,"score":6670,"good":58,"miss":3,"kills":58,"level":1,"hp":79},"runner":{"events":80,"score":5846,"good":40,"miss":0,"kills":0,"level":1,"hp":100},"orbit":{"events":80,"score":13640,"good":80,"miss":0,"kills":0,"level":1,"hp":100},"neon":{"duration":40,"beats":80,"detected":80},"forge":{"duration":42,"beats":80,"detected":80},"dream":{"duration":48,"beats":80,"detected":103}}. URL https://beatforge.nickuz.workers.dev/ · GitHub https://github.com/Whoisnicko/beatforge. Pendiente playtest humano, Cloudflare HTTP y Drive.
