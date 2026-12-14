INSERT INTO students (
    matricula,
    documento,
    nombres,
    apellidos,
    carrera,
    semestre,
    promedio,
    estado
)
VALUES
(
    'UA-2026-001',
    '777776',
    'Carlos',
    'Perez',
    'Ingenieria de Sistemas',
    7,
    85,
    'ACTIVO'
),
(
    'UA-2026-002',
    '777777',
    'Maria',
    'Lopez',
    'Administracion de Empresas',
    5,
    92,
    'ACTIVO'
),
(
    'UA-2026-003',
    '777778',
    'Luis',
    'Rojas',
    'Ingenieria Industrial',
    3,
    76,
    'INACTIVO'
),
(
    'UA-2026-004',
    '7777769',
    'Ana',
    'Vargas',
    'Ingenieria de Sistemas',
    10,
    88,
    'GRADUADO'
),
(
    'UA-2026-005',
    '7777765',
    'Mariel',
    'Condori',
    'Ingenieria de Sistemas',
    2,
    66,
    'GRADUADO'
)
ON CONFLICT (matricula) DO NOTHING;