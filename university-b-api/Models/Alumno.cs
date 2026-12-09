using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace UniversityB.Api.Models;

[Table("alumnos")]
public class Alumno
{
    [Key]
    [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
    public int CodigoEstudiante { get; set; }

    [Required]
    [MaxLength(30)]
    public string NumeroRegistro { get; set; } = string.Empty;

    [Required]
    [MaxLength(30)]
    public string CedulaIdentidad { get; set; } = string.Empty;

    [Required]
    [MaxLength(200)]
    public string NombreCompleto { get; set; } = string.Empty;

    [Required]
    [MaxLength(150)]
    public string ProgramaAcademico { get; set; } = string.Empty;

    [Range(1, int.MaxValue)]
    public int NivelAcademico { get; set; }

    [Range(0, 100)]
    [Column(TypeName = "decimal(5,2)")]
    public decimal NotaMedia { get; set; }

    [Required]
    [MaxLength(20)]
    public string SituacionAcademica { get; set; } = "REGULAR";
}