# UniConnect SCZ

## Actividad 04 - Programación IV

Centralizador académico que integra tres universidades
independientes mediante servicios REST, patrones de diseño
y un contrato académico común.

Proyecto académico demostrativo. Los datos utilizados son
datos de prueba y no corresponden a una integración oficial
con las universidades mencionadas.

## 1. Objetivo

Demostrar la interoperabilidad entre sistemas académicos
desarrollados con diferentes lenguajes, frameworks,
bases de datos y nomenclaturas.

UniConnect permite consultar y consolidar información
de las tres universidades desde una interfaz gráfica.

## 2. Tecnologías utilizadas

| Componente | Tecnología | Base de datos | Puerto API | Puerto BD |
|---|---|---|---|---|
| Universidad A - UPSA | NestJS / TypeScript / TypeORM | PostgreSQL | 3001 | 5437 |
| Universidad B - UCB | Laravel / PHP / Eloquent | MySQL | 3002 | 3309 |
| Universidad C - UPDS | FastAPI / Python / SQLAlchemy | SQL Server | 3003 | 14339 |
| UniConnect API | NestJS / TypeScript | No aplica en esta actividad | 3000 | - |
| UniConnect Web | React / TypeScript / Vite | No aplica | 5173 | - |

## 3. Arquitectura

```mermaid
flowchart TD
    WEB[Frontend React] --> CENTRAL[UniConnect API]
    CENTRAL --> AA[Adapter A]
    CENTRAL --> AB[Adapter B]
    CENTRAL --> AC[Adapter C]

    AA --> A[UPSA - NestJS]
    AB --> B[UCB - Laravel]
    AC --> C[UPDS - FastAPI]

    A --> RA[Repository A]
    B --> RB[Repository B]
    C --> RC[Repository C]

    RA --> PG[(PostgreSQL)]
    RA --> MA[Memoria A]

    RB --> MY[(MySQL)]
    RB --> MB[Memoria B]

    RC --> SQL[(SQL Server)]
    RC --> MC[Memoria C]
```

## 4. Patrones de diseño

### Repository

Separa la lógica de negocio del acceso a los datos.

Cada universidad dispone de implementaciones para consultar
información desde su base de datos y desde memoria.

### Adapter

Permite que UniConnect consuma las APIs de las universidades,
transformando sus diferentes formatos al contrato AcademicRecord.

Cada universidad conserva su propia estructura interna.

### Inyección de dependencias

Permite proporcionar las implementaciones de repositorios y
adaptadores a los servicios, reduciendo el acoplamiento entre
componentes.

## 5. Contrato académico consolidado

```typescript
export interface AcademicRecord {
    universityId: string;
    enrolment: string;
    document: string;
    fullname: string;
    program: string;
    semester: number | null;
    AcademicYear: number | null;
    average: number;
    status: 'ACTIVE' | 'INACTIVE' | 'GRADUATED';
}
```

### Equivalencias

| AcademicRecord | Universidad A | Universidad B | Universidad C |
|---|---|---|---|
| universityId | A | B | C |
| enrolment | matricula | student_code | registration_code |
| document | documento | identity_number | national_id |
| fullname | nombres + apellidos | First_name + Last_name | given_names + family_names |
| program | carrera | program | degree_name |
| semester | semestre | Academic Level | null |
| AcademicYear | null | null | year_of_study |
| average | promedio | gpa * 5 | grade_average |
| status | Conversión de texto | Conversión numérica | Conversión de estado |

Las calificaciones se consolidan en una escala de 0 a 100.
La Universidad C utiliza años académicos, mientras que
las universidades A y B utilizan semestres en esta implementación.

## 6. Requisitos

- Git.
- Docker Desktop.
- Node.js 26 y npm.
- PHP 8.4 y Composer.
- Extensiones PHP requeridas por Laravel, incluyendo pdo_mysql.
- Python 3.11.
- ODBC Driver 17 for SQL Server.
- Visual Studio Code (opcional).
- Postman o PowerShell para realizar pruebas.

## 7. Instalación y ejecución local

Las siguientes instrucciones están destinadas a una instalación
nueva. No se deben sobrescribir archivos .env ni reinicializar
bases de datos existentes sin revisar su contenido.

### 7.1 Descargar el repositorio

```powershell
git clone -b actividad-04-uniconnect https://github.com/Blacberry1/UniConnect-SCZ.git
cd UniConnect-SCZ
```

### 7.2 Configurar variables de entorno

Desde la raíz del repositorio:

```powershell
if (!(Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
}

if (!(Test-Path "university-a-api/.env")) {
    Copy-Item "university-a-api/.env.example" "university-a-api/.env"
}

if (!(Test-Path "university-b-api/.env")) {
    Copy-Item "university-b-api/.env.example" "university-b-api/.env"
}

if (!(Test-Path "university-c-api/.env")) {
    Copy-Item "university-c-api/.env.example" "university-c-api/.env"
}
```

Configurar contraseñas locales seguras.

Las credenciales de PostgreSQL y MySQL deben coincidir
entre Docker Compose y las configuraciones de sus respectivas APIs.

Configurar también las credenciales de administración y del
usuario de aplicación de SQL Server siguiendo el archivo
university-c-api/.env.example.

No publicar archivos .env en GitHub.

### 7.3 Iniciar PostgreSQL y MySQL

Desde la raíz del repositorio:

```powershell
docker compose up -d
docker compose ps
```

### 7.4 Iniciar SQL Server

Desde otra terminal ubicada en la raíz:

```powershell
cd university-c-api
docker compose up -d
docker compose ps
```

Esperar a que las bases de datos estén disponibles.

### 7.5 Universidad A - UPSA

En una terminal desde la raíz:

```powershell
cd university-a-api
npm.cmd ci
npm.cmd run start:dev
```

En una instalación nueva, cargar los registros iniciales desde
otra terminal ubicada en la raíz:

```powershell
Get-Content -Raw university-a-api/database/seed.sql | docker exec -i university-a-db psql -v ON_ERROR_STOP=1 -U university_a -d university_a_db
```

Ajustar el nombre de la base de datos y usuario si se modificó
la configuración de ejemplo.

API:

http://localhost:3001/api/students

### 7.6 Universidad B - UCB

En una nueva terminal desde la raíz:

```powershell
cd university-b-api

composer install
php artisan key:generate
php artisan config:clear
php artisan migrate
php artisan db:seed --class=StudentSeeder
php artisan serve --host=127.0.0.1 --port=3002
```

La generación de APP_KEY y la carga inicial de datos son pasos
para instalaciones nuevas.

API:

http://127.0.0.1:3002/api/students

### 7.7 Universidad C - UPDS

En una nueva terminal desde la raíz:

```powershell
cd university-c-api

python -m venv .venv

.\.venv\Scripts\python.exe -m pip install -r requirements.txt

.\.venv\Scripts\python.exe scripts\init_database.py

.\.venv\Scripts\python.exe -m alembic upgrade head

.\.venv\Scripts\python.exe -m scripts.seed_students

.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 3003 --reload
```

API:

http://127.0.0.1:3003/api/students

Documentación Swagger:

http://127.0.0.1:3003/docs

### 7.8 Centralizador UniConnect

En una nueva terminal desde la raíz:

```powershell
cd uniconnect-api

npm.cmd ci
npm.cmd run start:dev
```

API consolidada:

http://localhost:3000/api/universities/students

### 7.9 Frontend UniConnect

En una nueva terminal desde la raíz:

```powershell
cd uniconnect-web

npm.cmd ci
npm.cmd run dev
```

Abrir:

http://127.0.0.1:5173

El frontend utiliza el proxy de desarrollo de Vite para
comunicarse con la API de UniConnect.

Mantener las cuatro APIs y las bases de datos en ejecución.

## 8. Endpoints principales

| Método | Endpoint del centralizador | Descripción |
|---|---|---|
| GET | /api/universities/students | Consultar las tres bases de datos |
| GET | /api/universities/students/demo/memory | Consultar las tres universidades en memoria |

### Universidad C

| Método | Endpoint | Descripción |
|---|---|---|
| GET | /api/students | Listar estudiantes |
| POST | /api/students | Registrar estudiante |
| GET | /api/students/active | Consultar estudiantes activos |
| GET | /api/students/document/{document} | Buscar por documento |
| GET | /api/students/validate/{code} | Validar código |
| GET | /api/students/{student_id} | Consultar por ID |
| PATCH | /api/students/{student_id} | Modificar estudiante |
| DELETE | /api/students/{student_id} | Eliminar estudiante |
| GET | /api/students/demo/memory | Consultar datos en memoria |

## 9. Modos de almacenamiento

### Base de datos

Consulta información persistente en PostgreSQL, MySQL
y SQL Server.

### Memoria

Consulta registros de demostración independientes de los
registros almacenados en las bases de datos.

Los dos orígenes no se sincronizan automáticamente.

El modo demostración es de solo consulta y no implica que
todas las APIs puedan arrancar sin sus bases de datos.

## 10. Funcionalidades de la interfaz

- Visualización de estudiantes consolidados.
- Cantidad total de estudiantes.
- Cantidad de estudiantes por universidad.
- Búsqueda por datos académicos.
- Filtros por universidad.
- Selección del origen de información.
- Visualización de semestres y años académicos.
- Promedios normalizados.
- Estados académicos.
- Actualización de registros consultados.

## 11. Pruebas realizadas

Con los cinco estudiantes iniciales de cada universidad:

| Prueba | Resultado |
|---|---|
| UPSA - PostgreSQL | 5 estudiantes |
| UCB - MySQL | 5 estudiantes |
| UPDS - SQL Server | 5 estudiantes |
| UniConnect - Base de datos | 15 estudiantes |
| UniConnect - Memoria | 15 estudiantes |
| CRUD de Universidad C | Verificado |
| Prácticas profesionales de Universidad A | Conservado |
| Filtros y búsqueda desde frontend | Verificado |
| Compilación del frontend | Correcta |

Comprobar la integración desde PowerShell:

```powershell
$bd = Invoke-RestMethod http://localhost:3000/api/universities/students

$memoria = Invoke-RestMethod http://localhost:3000/api/universities/students/demo/memory

$bd.Count
$memoria.Count

$bd | Group-Object universityId | Select-Object Name, Count
```

Los totales pueden cambiar si se modifican los datos persistentes.

## 12. Persistencia y seguridad

Las bases de datos utilizan volúmenes de Docker.

No ejecutar docker compose down -v si se desea conservar
la información almacenada.

Los archivos .env, dependencias y entornos virtuales no forman
parte del repositorio.

La configuración está orientada al desarrollo local,
no a un despliegue de producción.

## 13. Alcance y trabajo pendiente

La Actividad 04 integra las tres universidades y presenta
sus registros mediante una interfaz gráfica.

Para las siguientes etapas quedan pendientes:

- CRUD de estudiantes de las universidades A y B.
- Operaciones CRUD desde el centralizador y frontend.
- Módulo de Bolsa Laboral.
- Autenticación y roles.
- Pruebas automatizadas adicionales.
- Validación de una instalación completa desde cero.

## 14. Repositorio

https://github.com/Blacberry1/UniConnect-SCZ

Rama de la Actividad 04: actividad-04-uniconnect.

Documentación histórica:

[Actividades 02 y 03](docs/ACTIVIDADES_02_03.md)


---

## Proyecto final de Programacion IV

La rama `proyecto-final` incorpora la consolidacion definitiva
de UniConnect SCZ y el desarrollo de UniConnect Oportunidades.

### Componentes

| Servicio | Tecnologia | Puerto |
| --- | --- | --- |
| Universidad A | NestJS / PostgreSQL | 3001 |
| Universidad B | Laravel / MySQL | 3002 |
| Universidad C | FastAPI / SQL Server | 3003 |
| Centralizador UniConnect | NestJS | 3000 |
| Frontend academico | React / Vite | 5173 |
| UniConnect Oportunidades | FastAPI / SQLite | 3004 |

### Mejoras realizadas

- Integracion de tres fuentes academicas independientes.
- Normalizacion de registros academicos.
- Consulta desde base de datos y memoria.
- Tolerancia a fallos mediante Promise.allSettled.
- Limite de espera de cinco segundos por proveedor.
- Reporte de disponibilidad por universidad.
- Gestion de oportunidades laborales y practicas.
- Validacion academica mediante Strategy.
- Gestion de postulaciones mediante State.
- Persistencia mediante Repository.

### Resultados verificados

- 15 estudiantes consolidados desde bases de datos.
- 15 estudiantes consultados desde memoria.
- 10 estudiantes disponibles durante la caida de UCB.
- Validacion academica de UPSA y UPDS durante dicha caida.
- Recuperacion de UCB y de los 15 registros.
- 26 pruebas integrales superadas.
- Persistencia de datos comprobada despues de reiniciar el servicio.

### Documentacion del proyecto propio

[UniConnect Oportunidades](./uniconnect-oportunidades/README.md)

### Interfaces

- Centralizador academico: http://127.0.0.1:5173
- Oportunidades estudiantiles: http://127.0.0.1:3004
