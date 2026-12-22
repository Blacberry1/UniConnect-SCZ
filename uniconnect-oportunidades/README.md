# UniConnect Oportunidades

Proyecto final de Programacion IV - UPDS.

## Descripcion

Sistema de gestion de oportunidades laborales y practicas profesionales
integrado con el centralizador academico UniConnect SCZ.

Permite consultar oportunidades, validar requisitos academicos,
registrar postulaciones y gestionar sus estados.

## Tecnologias

- Python 3.11
- FastAPI
- Uvicorn
- SQLite
- HTML, CSS y JavaScript
- REST API

## Arquitectura

El proyecto separa las responsabilidades en:

- Controllers: endpoints HTTP.
- Services: reglas de negocio.
- Repositories: acceso a datos.
- Adapters: comunicacion con UniConnect.
- Patterns: implementacion de Strategy y State.
- Schemas: validacion y contratos de datos.
- Models: estados y tipos del dominio.

## Patrones de diseno

| Patron | Aplicacion |
| --- | --- |
| Adapter | Consume y adapta el reporte academico de UniConnect SCZ. |
| Repository | Separa la persistencia SQLite de la logica de negocio. |
| Strategy | Aplica distintos requisitos para practicas y ofertas laborales. |
| State | Controla las transiciones de las postulaciones. |

## Instalacion

Primero iniciar UniConnect SCZ y sus proveedores academicos
siguiendo las instrucciones del README principal del repositorio.

Desde la carpeta uniconnect-oportunidades:

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 3004
```

La base de datos SQLite se crea automaticamente durante el inicio.

## Accesos

- Interfaz: http://127.0.0.1:3004
- Swagger: http://127.0.0.1:3004/docs
- Centralizador: http://127.0.0.1:5173

## Endpoints

| Metodo | Endpoint |
| --- | --- |
| GET | /api/health |
| GET | /api/opportunities |
| GET | /api/opportunities/{id} |
| POST | /api/opportunities |
| PUT | /api/opportunities/{id} |
| DELETE | /api/opportunities/{id} |
| POST | /api/eligibility/check |
| GET | /api/applications |
| GET | /api/applications/{id} |
| POST | /api/applications |
| PATCH | /api/applications/{id}/status |

## Reglas de negocio

- Las practicas requieren estudiantes activos.
- Las ofertas laborales admiten estudiantes activos y graduados.
- Cada oportunidad configura sus propios requisitos academicos.
- No se permiten postulaciones duplicadas.
- Una oportunidad cerrada no admite postulaciones.
- Las solicitudes pendientes deben pasar a revision antes de aprobarse.
- Las solicitudes aprobadas y rechazadas son estados finales.

## Tolerancia a fallos

UniConnect Oportunidades consulta el reporte de disponibilidad del
centralizador. Si una universidad falla, las demas permanecen
consultables.

La validacion academica de una universidad desconectada devuelve
un error de indisponibilidad temporal.

No se confunde una fuente desconectada con un estudiante inexistente.

## Pruebas

Desde la raiz del repositorio, con todos los servicios activos:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File ".\uniconnect-oportunidades\tests\integration.ps1"
```

Resultados comprobados:

- 4 pruebas de integracion.
- 4 pruebas CRUD y Repository.
- 4 pruebas Strategy.
- 14 pruebas de postulaciones y State.
- Total: 26 pruebas superadas.

Adicionalmente se verifico la persistencia de las postulaciones
aprobada y rechazada y de la oportunidad cerrada despues de
reiniciar Uvicorn.

Las pruebas generan registros QA de demostracion.
Las postulaciones conservan su historial.

## Alcance

Aplicacion academica de demostracion local.
Los datos y requisitos utilizados son ficticios.
No incluye autenticacion ni autorizacion para un entorno productivo.
