namespace UniversityB.Api.DTOs;

public class ValidacionMatriculaDto
{
    public string NumeroRegistro { get; set; } = string.Empty;

    public string SituacionAcademica { get; set; } = string.Empty;

    public bool Habilitado { get; set; }
}