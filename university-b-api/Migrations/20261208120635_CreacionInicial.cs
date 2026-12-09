using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace university_b_api.Migrations
{
    /// <inheritdoc />
    public partial class CreacionInicial : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "alumnos",
                columns: table => new
                {
                    CodigoEstudiante = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    NumeroRegistro = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    CedulaIdentidad = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    NombreCompleto = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    ProgramaAcademico = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: false),
                    NivelAcademico = table.Column<int>(type: "int", nullable: false),
                    NotaMedia = table.Column<decimal>(type: "decimal(5,2)", precision: 5, scale: 2, nullable: false),
                    SituacionAcademica = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false, defaultValue: "REGULAR")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_alumnos", x => x.CodigoEstudiante);
                    table.CheckConstraint("CK_Alumnos_NivelAcademico", "NivelAcademico > 0");
                    table.CheckConstraint("CK_Alumnos_NotaMedia", "NotaMedia BETWEEN 0 AND 100");
                    table.CheckConstraint("CK_Alumnos_SituacionAcademica", "SituacionAcademica IN ('REGULAR', 'SUSPENDIDO', 'EGRESADO')");
                });

            migrationBuilder.CreateIndex(
                name: "IX_alumnos_NumeroRegistro",
                table: "alumnos",
                column: "NumeroRegistro",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "alumnos");
        }
    }
}
