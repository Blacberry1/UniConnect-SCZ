using UniversityB.Api.Models;
using UniversityB.Api.DTOs;

namespace UniversityB.Api.Interfaces;

public interface IAlumnosService
{
    Task<List<Alumno>> ObtenerTodosAsync();

    Task<Alumno?> ObtenerPorCodigoAsync(int codigo);

    Task<List<Alumno>> BuscarPorCedulaAsync(string cedula);

    Task<List<Alumno>> ObtenerRegularesAsync();

    Task<ValidacionMatriculaDto?> ValidarRegistroAsync(
        string registro);

    Task<List<Alumno>> BuscarPorNivelAsync(int nivel);

    Task<List<Alumno>> BuscarPorProgramaAsync(string programa);

    Task<List<Alumno>> ObtenerEgresadosAsync();

    Task<List<Alumno>> BuscarPorNotaAsync(decimal nota);

    Task<EstadisticaAcademicaDto> ObtenerEstadisticaAsync();
}