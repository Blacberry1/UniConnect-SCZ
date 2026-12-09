namespace UniversityB.Api.DTOs;

public class EstadisticaAcademicaDto
{
    public int TotalAlumnos { get; set; }

    public int AlumnosRegulares { get; set; }

    public int AlumnosSuspendidos { get; set; }

    public int AlumnosEgresados { get; set; }

    public decimal MediaInstitucional { get; set; }
}