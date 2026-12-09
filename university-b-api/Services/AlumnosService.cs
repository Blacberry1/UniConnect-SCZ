using Microsoft.EntityFrameworkCore;
using UniversityB.Api.Data;
using UniversityB.Api.Models;
using UniversityB.Api.DTOs;
using UniversityB.Api.Interfaces;

namespace UniversityB.Api.Services;

public class AlumnosService : IAlumnosService
{
    private readonly UniversityBDbContext _context;

    public AlumnosService(UniversityBDbContext context)
    {
        _context = context;
    }

    // Listar todos los alumnos.
    public async Task<List<Alumno>> ObtenerTodosAsync()
    {
        return await _context.Alumnos
            .AsNoTracking()
            .OrderBy(a => a.CodigoEstudiante)
            .ToListAsync();
    }

    // Buscar un alumno por su codigo.
    public async Task<Alumno?> ObtenerPorCodigoAsync(int codigo)
    {
        return await _context.Alumnos
            .AsNoTracking()
            .FirstOrDefaultAsync(
                a => a.CodigoEstudiante == codigo);
    }

    // Buscar alumnos por cedula de identidad.
    public async Task<List<Alumno>> BuscarPorCedulaAsync(
        string cedula)
    {
        return await _context.Alumnos
            .AsNoTracking()
            .Where(a => a.CedulaIdentidad == cedula)
            .OrderBy(a => a.CodigoEstudiante)
            .ToListAsync();
    }

    // Listar alumnos regulares.
    public async Task<List<Alumno>> ObtenerRegularesAsync()
    {
        return await _context.Alumnos
            .AsNoTracking()
            .Where(a => a.SituacionAcademica == "REGULAR")
            .OrderBy(a => a.CodigoEstudiante)
            .ToListAsync();
    }

    // Validar el registro academico.
    public async Task<ValidacionMatriculaDto?> ValidarRegistroAsync(
        string registro)
    {
        var alumno = await _context.Alumnos
            .AsNoTracking()
            .FirstOrDefaultAsync(
                a => a.NumeroRegistro == registro);

        if (alumno == null)
        {
            return null;
        }

        return new ValidacionMatriculaDto
        {
            NumeroRegistro = alumno.NumeroRegistro,
            SituacionAcademica = alumno.SituacionAcademica,
            Habilitado = alumno.SituacionAcademica == "REGULAR"
        };
    }

    // Buscar alumnos por nivel academico.
    public async Task<List<Alumno>> BuscarPorNivelAsync(int nivel)
    {
        if (nivel < 1)
        {
            throw new ArgumentException(
                "El nivel academico debe ser positivo");
        }

        return await _context.Alumnos
            .AsNoTracking()
            .Where(a => a.NivelAcademico == nivel)
            .OrderBy(a => a.CodigoEstudiante)
            .ToListAsync();
    }

    // Buscar alumnos por programa academico.
    public async Task<List<Alumno>> BuscarPorProgramaAsync(
        string programa)
    {
        if (string.IsNullOrWhiteSpace(programa))
        {
            throw new ArgumentException(
                "Debe ingresar un programa academico");
        }

        programa = programa.Trim();

        return await _context.Alumnos
            .AsNoTracking()
            .Where(a => a.ProgramaAcademico.Contains(programa))
            .OrderBy(a => a.CodigoEstudiante)
            .ToListAsync();
    }

    // Listar alumnos egresados.
    public async Task<List<Alumno>> ObtenerEgresadosAsync()
    {
        return await _context.Alumnos
            .AsNoTracking()
            .Where(a => a.SituacionAcademica == "EGRESADO")
            .OrderBy(a => a.CodigoEstudiante)
            .ToListAsync();
    }

    // Buscar alumnos con nota igual o superior.
    public async Task<List<Alumno>> BuscarPorNotaAsync(decimal nota)
    {
        if (nota < 0 || nota > 100)
        {
            throw new ArgumentException(
                "La nota debe estar entre 0 y 100");
        }

        return await _context.Alumnos
            .AsNoTracking()
            .Where(a => a.NotaMedia >= nota)
            .OrderBy(a => a.CodigoEstudiante)
            .ToListAsync();
    }

    // Generar estadistica academica.
    public async Task<EstadisticaAcademicaDto>
        ObtenerEstadisticaAsync()
    {
        var alumnos = await _context.Alumnos
            .AsNoTracking()
            .ToListAsync();

        return new EstadisticaAcademicaDto
        {
            TotalAlumnos = alumnos.Count,

            AlumnosRegulares = alumnos.Count(
                a => a.SituacionAcademica == "REGULAR"),

            AlumnosSuspendidos = alumnos.Count(
                a => a.SituacionAcademica == "SUSPENDIDO"),

            AlumnosEgresados = alumnos.Count(
                a => a.SituacionAcademica == "EGRESADO"),

            MediaInstitucional = alumnos.Count > 0
                ? Math.Round(alumnos.Average(a => a.NotaMedia), 2)
                : 0
        };
    }
}