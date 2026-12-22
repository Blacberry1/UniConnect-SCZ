# UniConnect Oportunidades

Proyecto propio de Programacion IV.

Sistema de gestion de oportunidades laborales y practicas
profesionales, independiente de las universidades proveedoras.

## Tecnologias

- Python y FastAPI.
- SQLite.
- API REST.

## Arquitectura

- Controllers: gestion de solicitudes HTTP.
- Services: logica de aplicacion.
- Repository: abstraccion de la persistencia.
- SQLite: almacenamiento de oportunidades y postulaciones.

## Ejecucion

Desde esta carpeta:

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --port 3004
```

Swagger: http://127.0.0.1:3004/docs

La base de datos se crea automaticamente al iniciar.

Los registros iniciales son ficticios y tienen fines academicos.
