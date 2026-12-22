import { useEffect, useMemo, useState } from 'react'
import {
  GraduationCap, Database, HardDrive, Users,
  Building2, Search, RefreshCw, AlertCircle
} from 'lucide-react'

import './App.css'

type Source = 'database' | 'memory'
type University = 'A' | 'B' | 'C'
type AcademicStatus = 'ACTIVE' | 'INACTIVE' | 'GRADUATED'

interface AcademicRecord {
  universityId: University
  enrolment: string
  document: string
  fullname: string
  program: string
  semester: number | null
  AcademicYear: number | null
  average: number
  status: AcademicStatus
}

interface UniversityAvailability {
  universityId: University
  status: 'AVAILABLE' | 'UNAVAILABLE'
  count: number | null
  message?: string
}

interface AcademicReport {
  source: Source
  complete: boolean
  records: AcademicRecord[]
  providers: UniversityAvailability[]
}

const universities = ['A', 'B', 'C'] as const

const universityNames = {
  A: { short: 'UPSA', name: 'Universidad Privada de Santa Cruz de la Sierra' },
  B: { short: 'UCB', name: 'Universidad Católica Boliviana San Pablo' },
  C: { short: 'UPDS', name: 'Universidad Privada Domingo Savio' },
}

const databaseNames = {
  A: 'PostgreSQL',
  B: 'MySQL',
  C: 'SQL Server',
}

const statusLabels: Record<AcademicStatus, string> = {
  ACTIVE: 'Activo',
  INACTIVE: 'Inactivo',
  GRADUATED: 'Graduado',
}

const displayEnrolment = (record: AcademicRecord) =>
  record.universityId === 'A'
    ? record.enrolment.replace(/^UA-/, 'UPSA-')
    : record.enrolment

const normalize = (value: string) =>
  value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

function App() {
  const [records, setRecords] = useState<AcademicRecord[]>([])
  const [providers, setProviders] = useState<UniversityAvailability[]>([])
  const [source, setSource] = useState<Source>('database')
  const [university, setUniversity] = useState<University | 'ALL'>('ALL')
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    const endpoint = source === 'memory'
      ? '/api/universities/students/demo/memory/report'
      : '/api/universities/students/report'

    async function loadStudents() {
      try {
        const response = await fetch(endpoint, {
          signal: controller.signal,
          headers: { Accept: 'application/json' },
        })

        if (!response.ok) {
          throw new Error(`Error HTTP ${response.status}`)
        }

        const data: AcademicReport = await response.json()

        if (
          !Array.isArray(data.records) ||
          !Array.isArray(data.providers) ||
          data.source !== source ||
          !universities.every(id =>
            data.providers.some(p =>
              p.universityId === id &&
              ['AVAILABLE', 'UNAVAILABLE'].includes(p.status)
            )
          )
        ) {
          throw new Error('Formato del reporte incorrecto')
        }

        if (!controller.signal.aborted) {
          setRecords(data.records)
          setProviders(data.providers)
        }

      } catch (err) {
        if (!controller.signal.aborted) {
          setRecords([])
          setProviders([])
          setError(err instanceof Error ? err.message : 'Error de conexión')
        }

      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    void loadStudents()

    return () => controller.abort()
  }, [source, revision])

  function changeSource(next: Source) {
    if (next === source) return

    setRecords([])
    setProviders([])
    setError('')
    setLoading(true)
    setSource(next)
  }

  function refresh() {
    setRecords([])
    setProviders([])
    setError('')
    setLoading(true)
    setRevision(value => value + 1)
  }

  const unavailable = providers.filter(
    provider => provider.status === 'UNAVAILABLE'
  )

  const partial = !loading && !error && unavailable.length > 0

  const allUnavailable = partial &&
    unavailable.length === universities.length

  const selectedUnavailable = university !== 'ALL' &&
    unavailable.some(provider => provider.universityId === university)

  const unavailableNames = unavailable
    .map(provider => universityNames[provider.universityId].short)
    .join(', ')

  const filtered = useMemo(() => {
    const search = normalize(query.trim())

    return records.filter(record => {
      const sameUniversity =
        university === 'ALL' || record.universityId === university

      const matches = normalize(
        `${record.fullname} ${record.enrolment} ${displayEnrolment(record)} ${record.document} ${record.program}`
      ).includes(search)

      return sameUniversity && matches
    })
  }, [records, university, query])

  const connectionClass = loading
    ? 'waiting'
    : error || allUnavailable
      ? 'offline'
      : partial
        ? 'waiting'
        : 'online'

  const connectionText = loading
    ? 'Consultando'
    : error
      ? 'Sin conexión'
      : allUnavailable
        ? 'Universidades no disponibles'
        : partial
          ? 'Información parcial'
          : 'API conectada'

  return (
    <div className="layout">
      <header className="header">
        <div className="header-content">
          <div className="brand">
            <div className="brand-icon"><GraduationCap size={28} /></div>
            <div>
              <strong>UniConnect<span> SCZ</span></strong>
              <small>Centralizador académico</small>
            </div>
          </div>

          <div className={`connection ${connectionClass}`}>
            <i />
            {connectionText}
          </div>
        </div>
      </header>

      <main className="dashboard">
        <section className="page-heading">
          <div>
            <p className="eyebrow">GESTIÓN ACADÉMICA</p>
            <h1>Estudiantes consolidados</h1>
            <p>Consulta la información académica de las tres universidades.</p>
          </div>

          <button className="refresh-button" onClick={refresh} disabled={loading}>
            <RefreshCw size={17} className={loading ? 'spin' : ''} />
            Actualizar
          </button>
        </section>

        <section className="stats">
          <article className="stat total">
            <div className="stat-label"><Users size={20} /> Total estudiantes</div>

            <strong>
              {loading || error || allUnavailable ? '—' : records.length}
            </strong>

            <small>
              {partial ? 'Registros disponibles' : 'Registros consolidados'}
            </small>
          </article>

          {universities.map(id => {
            const provider = providers.find(p => p.universityId === id)

            return (
              <article className="stat" key={id}>
                <div className="stat-label">
                  <Building2 size={20} /> {universityNames[id].short}
                </div>

                <small className="university-full-name">
                  {universityNames[id].name}
                </small>

                <strong>
                  {loading || error ? '—' : provider?.count ?? '—'}
                </strong>

                <small>
                  {source === 'memory' ? 'Arreglo en memoria' : databaseNames[id]}
                </small>

                {!loading && !error && provider && (
                  <small className={`provider-health ${provider.status.toLowerCase()}`}>
                    {provider.status === 'AVAILABLE'
                      ? '● Disponible'
                      : '● No disponible'}
                  </small>
                )}
              </article>
            )
          })}
        </section>

        <section className="records-panel">
          <div className="panel-top">
            <div>
              <h2>Registros académicos</h2>
              <p>Selecciona el origen de información.</p>
            </div>

            <div className="source-selector">
              <button
                className={source === 'database' ? 'selected' : ''}
                aria-pressed={source === 'database'}
                onClick={() => changeSource('database')}
              >
                <Database size={16} /> Base de datos
              </button>

              <button
                className={source === 'memory' ? 'selected memory' : ''}
                aria-pressed={source === 'memory'}
                onClick={() => changeSource('memory')}
              >
                <HardDrive size={16} /> Memoria
              </button>
            </div>
          </div>

          {source === 'memory' && (
            <div className="memory-notice">
              <AlertCircle size={18} />
              Modo de demostración: se consultan datos independientes en memoria.
            </div>
          )}

          {partial && (
            <div
              className={`availability-notice ${allUnavailable ? 'all-unavailable' : ''}`}
              role="alert"
            >
              <AlertCircle size={20} />
              <div>
                <strong>
                  {allUnavailable
                    ? 'Ninguna universidad está disponible.'
                    : 'Información académica parcial.'}
                </strong>

                <span>
                  {allUnavailable
                    ? 'Intenta actualizar cuando las fuentes estén disponibles.'
                    : `${unavailableNames} no está disponible. Se muestran ${records.length} registros de las demás universidades.`}
                </span>
              </div>
            </div>
          )}

          <div className="filters">
            <div className="university-filters">
              {(['ALL', ...universities] as const).map(id => (
                <button
                  key={id}
                  className={university === id ? 'active-filter' : ''}
                  onClick={() => setUniversity(id)}
                  aria-pressed={university === id}
                >
                  {id === 'ALL' ? 'Todas' : universityNames[id].short}
                </button>
              ))}
            </div>

            <div className="search">
              <Search size={18} />
              <input
                aria-label="Buscar estudiantes"
                placeholder="Buscar estudiante..."
                value={query}
                onChange={event => setQuery(event.target.value)}
              />
            </div>
          </div>

          {loading ? (
            <div className="message">
              <RefreshCw className="spin" size={24} />
              Consultando UniConnect...
            </div>
          ) : error ? (
            <div className="message error-message" role="alert">
              <AlertCircle size={24} />
              <strong>No se pudo consultar el centralizador.</strong>
              <span>{error}</span>
              <button onClick={refresh}>Reintentar</button>
            </div>
          ) : allUnavailable || selectedUnavailable ? (
            <div className="message error-message">
              <AlertCircle size={24} />
              <strong>Información temporalmente no disponible.</strong>
              <span>La fuente académica no responde.</span>
              <button onClick={refresh}>Reintentar</button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="message">No se encontraron estudiantes.</div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Universidad</th>
                    <th>Estudiante</th>
                    <th>Documento</th>
                    <th>Carrera</th>
                    <th>Periodo académico</th>
                    <th>Promedio</th>
                    <th>Estado</th>
                  </tr>
                </thead>

                <tbody>
                  {filtered.map(record => (
                    <tr key={`${record.universityId}-${record.enrolment}`}>
                      <td>
                        <span className={`university-tag uni-${record.universityId}`}>
                          {universityNames[record.universityId].short}
                        </span>
                      </td>
                      <td>
                        <strong>{record.fullname}</strong>
                        <small className="enrolment" title={`Código interno: ${record.enrolment}`}>
                          {displayEnrolment(record)}
                        </small>
                      </td>
                      <td>{record.document}</td>
                      <td>{record.program}</td>
                      <td>
                        {record.semester !== null
                          ? `Semestre ${record.semester}`
                          : record.AcademicYear !== null
                            ? `Año ${record.AcademicYear}`
                            : '—'}
                      </td>
                      <td>
                        <span className="average">{record.average}</span> / 100
                      </td>
                      <td>
                        <span className={`status ${record.status.toLowerCase()}`}>
                          {statusLabels[record.status]}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="panel-footer">
            {error || allUnavailable || selectedUnavailable
              ? 'Fuente no disponible'
              : `${filtered.length} de ${records.length} registros`}
            <span>Origen: {source === 'database' ? 'Base de datos' : 'Memoria'}</span>
          </div>
        </section>

        <footer>
          UniConnect SCZ · Integración académica UPSA, UCB y UPDS · Datos de prueba
        </footer>
      </main>
    </div>
  )
}

export default App
