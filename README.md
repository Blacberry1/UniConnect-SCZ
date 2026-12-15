# UniConnect SCZ

## Actividades 02 y 03 - Programación IV

**Estudiante:** Leonardo Domingo Tapia

## Descripción

Implementación de dos servicios académicos independientes
para el proyecto UniConnect SCZ, utilizando diferentes
tecnologías, bases de datos y nomenclaturas.

Ambas universidades proporcionan servicios REST mediante
JSON y utilizan el patrón de diseño Repository.

## Tecnologías

| Componente | Universidad A | Universidad B |
|---|---|---|
| Framework | NestJS | Laravel |
| Lenguaje | TypeScript | PHP |
| ORM | TypeORM | Eloquent |
| Base de datos | PostgreSQL 17 | MySQL 8.4 |
| Puerto API | 3001 | 3002 |
| Puerto BD | 5437 | 3309 |
| Calificaciones | 0 a 100 | 0 a 20 |

## Requisitos

- Git
- Docker Desktop
- Node.js 26
- npm
- PHP 8.4
- Composer
- Extensiones PHP: pdo_mysql, mysqli, fileinfo,
  mbstring, openssl y zip.
- Postman y DBeaver para las verificaciones.

## 1. Descargar el repositorio

```powershell
git clone -b clase-08-integracion https://github.com/Blacberry1/UniConnect-SCZ.git
cd UniConnect-SCZ
```

## 2. Configurar las variables de entorno

Desde la raíz del proyecto:

```powershell
Copy-Item .env.example .env
Copy-Item university-a-api/.env.example university-a-api/.env
Copy-Item university-b-api/.env.example university-b-api/.env
```

Reemplazar las contraseñas de ejemplo por contraseñas
locales seguras.

La contraseña de PostgreSQL debe coincidir en el archivo
.env principal y en el archivo .env de Universidad A.

La contraseña del usuario MySQL debe coincidir en el
archivo .env principal y en el archivo .env de Universidad B.

No publicar los archivos .env en GitHub.

## 3. Iniciar las bases de datos

Iniciar Docker Desktop y ejecutar desde la raíz:

```powershell
docker compose up -d
docker compose ps
```

Esperar a que ambas bases de datos estén disponibles.

## 4. Ejecutar Universidad A

Abrir una terminal desde la raíz:

```powershell
cd university-a-api
npm.cmd ci
npm.cmd run build
npm.cmd run start:dev
```

La API estará disponible en:

http://localhost:3001/api/students

TypeORM creará las tablas automáticamente cuando
DB_SYNCHRONIZE=true.

Esta configuración está destinada al desarrollo local.

### Cargar los estudiantes iniciales

Mantener Universidad A en ejecución.

Abrir otra terminal desde la raíz del proyecto:

```powershell
Get-Content -Raw university-a-api/database/seed.sql | docker exec -i university-a-db psql -v ON_ERROR_STOP=1 -U university_a -d university_a_db
```

El archivo SQL registra los cinco estudiantes iniciales
sin duplicar matrículas existentes.

## 5. Ejecutar Universidad B

Abrir otra terminal desde la raíz:

```powershell
cd university-b-api
composer install
php artisan key:generate
php artisan config:clear
php artisan migrate
php artisan db:seed --class=StudentSeeder
php artisan serve --host=127.0.0.1 --port=3002
```

La API estará disponible en:

http://127.0.0.1:3002/api/students

## 6. Endpoints de Universidad A

| Método | Endpoint | Descripción |
|---|---|---|
| GET | /api/students | Listar estudiantes |
| GET | /api/students/1 | Buscar por ID |
| GET | /api/students/active | Listar activos |
| GET | /api/students/document/777776 | Buscar por documento |
| GET | /api/students/validate/UA-2026-001 | Validar matrícula |

### Nomenclatura

- id
- matricula
- documento
- nombres
- apellidos
- carrera
- semestre
- promedio
- estado

Estados académicos:

- ACTIVO
- INACTIVO
- GRADUADO

## 7. Endpoints de Universidad B

| Método | Endpoint | Descripción |
|---|---|---|
| GET | /api/students | Listar estudiantes |
| GET | /api/students/1 | Buscar por ID |
| GET | /api/students/active | Listar activos |
| GET | /api/students/identity/4545448SC | Buscar por identidad |
| GET | /api/students/validate/UCB10 | Validar código |

Para las pruebas en Postman utilizar:

Accept: application/json

### Nomenclatura JSON

- student_code
- identity_number
- First_name
- Last_name
- program
- Academic Level
- gpa
- academic_status

Se utiliza student_code como corrección ortográfica
del campo studen_code presente en el diagrama.

### Ejemplo de respuesta

```json
{
  "student_code": "UCB10",
  "identity_number": "4545448SC",
  "First_name": "Jose",
  "Last_name": "Martinez",
  "program": "System Engineering",
  "Academic Level": 3,
  "gpa": 17,
  "academic_status": 1
}
```

Estados académicos definidos para esta implementación:

- 0: Inactivo.
- 1: Activo.
- 2: Graduado.

La base de datos MySQL incluye una restricción CHECK
para garantizar que el GPA se encuentre entre 0 y 20.

## 8. Arquitectura

Ambas universidades utilizan una arquitectura por capas:

Controller -> Service -> Repository -> ORM -> Base de datos

El patrón Repository permite separar la lógica de negocio
del acceso a los datos y aplicar la inversión de dependencias.

## 9. Persistencia

Las bases de datos utilizan volúmenes de Docker:

- university_a_data
- university_b_mysql_data

Los datos permanecen almacenados al detener y reiniciar
los contenedores.

Para detener los servicios:

```powershell
docker compose stop
```

Para iniciarlos nuevamente:

```powershell
docker compose start
```

No utilizar docker compose down -v si se desea conservar
la información almacenada.

## 10. Verificaciones

Las pruebas realizadas incluyen:

- Consultas de estudiantes.
- Consultas de estudiantes activos.
- Búsquedas por identificación.
- Validación de matrículas y códigos.
- Manejo de registros inexistentes en Universidad B.
- Persistencia de datos.
- Restricción del GPA en MySQL.

## Repositorio

https://github.com/Blacberry1/UniConnect-SCZ

Rama Actividad 02: actividad-02

Rama Actividad 03: clase-08-integracion

---

## Actividad 03 - Integración mediante el patrón Adapter

### Objetivo

Implementar el patrón de diseño Adapter para la comunicación entre las universidades A y B con el centralizador UniConnect, utilizando el contrato consolidado `AcademicRecord`.

### Arquitectura

| Componente | Tecnología | Puerto |
|---|---|---|
| Centralizador UniConnect | NestJS | 3000 |
| Universidad A | NestJS | 3001 |
| Universidad B | Laravel | 3002 |
| Base de datos A | PostgreSQL | 5437 |
| Base de datos B | MySQL | 3309 |

### Estructura del centralizador

```text
uniconnect-api/
└── src/
    ├── universities/
    │   ├── adapters/
    │   │   ├── university-a-adapter.ts
    │   │   └── university-b-adapter.ts
    │   ├── interfaces/
    │   │   ├── academic-record.interface.ts
    │   │   └── university-provider.interface.ts
    │   ├── universities.controller.ts
    │   ├── universities.service.ts
    │   └── universities.module.ts
    ├── app.module.ts
    └── main.ts
```

### Contrato académico consolidado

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

### Transformación de datos

| AcademicRecord | Universidad A | Universidad B |
|---|---|---|
| universityId | A | B |
| enrolment | matricula | student_code |
| document | documento | identity_number |
| fullname | nombres + apellidos | First_name + Last_name |
| program | carrera | program |
| semester | semestre | Academic Level |
| AcademicYear | null | null |
| average | promedio | gpa * 5 |
| status | Conversión de texto | Conversión numérica |

### Estados académicos

| Universidad A | Universidad B | UniConnect |
|---|---|---|
| ACTIVO | 1 | ACTIVE |
| INACTIVO | 0 | INACTIVE |
| GRADUADO | 2 | GRADUATED |

### Decisiones de implementación

- Se interpreta Academic Level de Universidad B como semestre académico.
- Se conserva AcademicYear como campo nullable del contrato original.
- Se normaliza el GPA de Universidad B a una escala de 0 a 100 mediante la multiplicación por 5.
- Se utilizan A y B como identificadores de las universidades.
- Se mantienen las equivalencias de estados numéricos implementadas en la Actividad 02.

Estas reglas de transformación son decisiones de implementación pendientes de confirmación por parte del docente.

Las bases de datos, las nomenclaturas originales y las APIs de las universidades permanecen independientes.

### Ejecución del centralizador

Primero iniciar las bases de datos y las APIs de Universidad A y Universidad B siguiendo las instrucciones anteriores.

Desde la raíz del repositorio:

```powershell
cd uniconnect-api
npm.cmd ci
npm.cmd run build
npm.cmd run start:dev
```

### Endpoint de integración

```http
GET http://localhost:3000/api/universities/students
```

El endpoint consulta ambas universidades mediante sus adaptadores y devuelve los registros consolidados según el contrato AcademicRecord.

### Pruebas realizadas

| Prueba | Resultado |
|---|---|
| Consulta Universidad A | 200 OK |
| Consulta Universidad B | 200 OK |
| Integración de ambas universidades | 200 OK |
| Consolidación de 10 estudiantes | Correcta |
| Transformación semestral | Correcta |
| Indisponibilidad de Universidad B | 502 Bad Gateway |
| Recuperación del servicio | 200 OK |
| Compilación final | Sin errores |
| Prueba unitaria inicial de NestJS | Superada |
| Prueba E2E inicial de NestJS | Superada |

La integración funcional fue verificada mediante Postman. Las pruebas automatizadas existentes corresponden al controlador inicial de NestJS.

### Resultado

Se integraron satisfactoriamente cinco estudiantes de Universidad A y cinco estudiantes de Universidad B mediante el patrón Adapter, conservando la independencia de los sistemas originales y utilizando un contrato académico común.