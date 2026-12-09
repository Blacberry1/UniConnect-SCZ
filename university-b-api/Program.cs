using Microsoft.EntityFrameworkCore;
using UniversityB.Api.Data;
using UniversityB.Api.Interfaces;
using UniversityB.Api.Services;

var builder = WebApplication.CreateBuilder(args);

// Configurar el puerto de la Universidad B.
builder.WebHost.UseUrls("http://localhost:3002");

// Registrar los controladores.
builder.Services.AddControllers();

// Registrar OpenAPI.
builder.Services.AddOpenApi();

// Obtener la cadena de conexion.
var connectionString = builder.Configuration
    .GetConnectionString("UniversityB")
    ?? throw new InvalidOperationException(
        "No se encontro la cadena de conexion UniversityB");

// Configurar Entity Framework Core con SQL Server.
builder.Services.AddDbContext<UniversityBDbContext>(
    options => options.UseSqlServer(connectionString));

// Registrar el servicio academico.
builder.Services.AddScoped<IAlumnosService, AlumnosService>();

var app = builder.Build();

// Habilitar OpenAPI en desarrollo.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

// Configurar las rutas de los controladores.
app.MapControllers();

// Inicializar los datos academicos.
using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider
        .GetRequiredService<UniversityBDbContext>();

    await context.Database.MigrateAsync();

    await AlumnosData.InicializarAsync(context);
}

// Iniciar la aplicacion.
app.Run();