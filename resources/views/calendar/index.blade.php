<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Calendario</title>

    <style>
      html, body {
        height: 100%;
        margin: 0;
      }

      /* body en columna: arriba el título, abajo el calendario ocupando todo */
      body {
        display: flex;
        flex-direction: column;
        font-family: system-ui, sans-serif;
      }

      #page-header {
        padding: 12px 16px;
        font-size: 20px;
        font-weight: 700;
      }

      #calendar-wrapper {
        flex: 1 1 auto;   /* ocupa todo el alto restante */
      }

      #calendar {
        height: 100%;      /* FullCalendar se ajusta al wrapper */
        width: 100%;
      }
    </style>

    <!-- CSS de FullCalendar (CDN) -->
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fullcalendar/daygrid@6.1.15/index.global.min.css">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fullcalendar/timegrid@6.1.15/index.global.min.css">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fullcalendar/list@6.1.15/index.global.min.css">

    @vite(['resources/css/app.css', 'resources/js/app.js'])
  </head>

  <body>
    <div id="page-header">Calendario</div>

    <div id="calendar-wrapper">
      <div id="calendar"></div>
    </div>
  </body>
</html>
