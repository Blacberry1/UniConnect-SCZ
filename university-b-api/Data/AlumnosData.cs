using Microsoft.EntityFrameworkCore;
using UniversityB.Api.Models;

namespace UniversityB.Api.Data;

public static class AlumnosData
{
    public static async Task InicializarAsync(
        UniversityBDbContext context)
    {
        if (await context.Alumnos.AnyAsync())
        {
            return;
        }

        var alumnos = new List<Alumno>
        {
            new Alumno
            {
                NumeroRegistro = "UB-2026-101",
                CedulaIdentidad = "8501201",
                NombreCompleto = "Diego Fernandez",
                ProgramaAcademico = "Ingenieria Informatica",
                NivelAcademico = 6,
                NotaMedia = 89.50m,
                SituacionAcademica = "REGULAR"
            },
            new Alumno
            {
                NumeroRegistro = "UB-2026-102",
                CedulaIdentidad = "8501202",
                NombreCompleto = "Valeria Mendoza",
                ProgramaAcademico = "Derecho",
                NivelAcademico = 4,
                NotaMedia = 94.20m,
                SituacionAcademica = "REGULAR"
            },
            new Alumno
            {
                NumeroRegistro = "UB-2026-103",
                CedulaIdentidad = "8501203",
                NombreCompleto = "Andres Salazar",
                ProgramaAcademico = "Ingenieria Civil",
                NivelAcademico = 3,
                NotaMedia = 72.80m,
                SituacionAcademica = "SUSPENDIDO"
            },
            new Alumno
            {
                NumeroRegistro = "UB-2026-104",
                CedulaIdentidad = "8501204",
                NombreCompleto = "Camila Suarez",
                ProgramaAcademico = "Ingenieria Informatica",
                NivelAcademico = 10,
                NotaMedia = 91.00m,
                SituacionAcademica = "EGRESADO"
            },
            new Alumno
            {
                NumeroRegistro = "UB-2026-105",
                CedulaIdentidad = "8501205",
                NombreCompleto = "Gabriel Rios",
                ProgramaAcademico = "Contaduria Publica",
                NivelAcademico = 8,
                NotaMedia = 83.50m,
                SituacionAcademica = "EGRESADO"
            }
        };

        await context.Alumnos.AddRangeAsync(alumnos);
        await context.SaveChangesAsync();

        Console.WriteLine(
            "Alumnos iniciales registrados en SQL Server.");
    }
}