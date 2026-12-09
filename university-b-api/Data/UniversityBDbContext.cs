using Microsoft.EntityFrameworkCore;
using UniversityB.Api.Models;

namespace UniversityB.Api.Data;

public class UniversityBDbContext : DbContext
{
    public UniversityBDbContext(
        DbContextOptions<UniversityBDbContext> options)
        : base(options)
    {
    }

    public DbSet<Alumno> Alumnos => Set<Alumno>();

    protected override void OnModelCreating(
        ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Alumno>(entity =>
        {
            entity.ToTable("alumnos", tabla =>
            {
                tabla.HasCheckConstraint(
                    "CK_Alumnos_NotaMedia",
                    "NotaMedia BETWEEN 0 AND 100");

                tabla.HasCheckConstraint(
                    "CK_Alumnos_NivelAcademico",
                    "NivelAcademico > 0");

                tabla.HasCheckConstraint(
                    "CK_Alumnos_SituacionAcademica",
                    "SituacionAcademica IN " +
                    "('REGULAR', 'SUSPENDIDO', 'EGRESADO')");
            });

            entity.HasKey(a => a.CodigoEstudiante);

            entity.HasIndex(a => a.NumeroRegistro)
                .IsUnique();

            entity.Property(a => a.NotaMedia)
                .HasPrecision(5, 2);

            entity.Property(a => a.SituacionAcademica)
                .HasDefaultValue("REGULAR");
        });
    }
}