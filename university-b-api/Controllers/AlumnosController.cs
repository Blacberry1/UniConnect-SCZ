using Microsoft.AspNetCore.Mvc;
using UniversityB.Api.Interfaces;

namespace UniversityB.Api.Controllers;

[ApiController]
[Route("api/alumnos")]
public class AlumnosController : ControllerBase
{
    private readonly IAlumnosService _service;

    public AlumnosController(IAlumnosService service)
    {
        _service = service;
    }

    // 1. Listar todos los alumnos.
    [HttpGet]
    public async Task<IActionResult> ObtenerTodos()
    {
        return Ok(await _service.ObtenerTodosAsync());
    }

    // 2. Buscar alumno por codigo.
    [HttpGet("{codigo:int}")]
    public async Task<IActionResult> ObtenerPorCodigo(int codigo)
    {
        if (codigo <= 0)
        {
            return BadRequest(new
            {
                mensaje = "El codigo debe ser positivo"
            });
        }

        var alumno = await _service.ObtenerPorCodigoAsync(codigo);

        if (alumno == null)
        {
            return NotFound(new
            {
                mensaje = "Alumno no encontrado"
            });
        }

        return Ok(alumno);
    }

    // 3. Buscar alumnos por cedula.
    [HttpGet("cedula/{cedula}")]
    public async Task<IActionResult> BuscarPorCedula(string cedula)
    {
        if (string.IsNullOrWhiteSpace(cedula))
        {
            return BadRequest(new
            {
                mensaje = "Debe ingresar una cedula"
            });
        }

        return Ok(await _service.BuscarPorCedulaAsync(cedula));
    }

    // 4. Listar alumnos regulares.
    [HttpGet("regulares")]
    public async Task<IActionResult> ObtenerRegulares()
    {
        return Ok(await _service.ObtenerRegularesAsync());
    }

    // 5. Validar registro academico.
    [HttpGet("validar/{registro}")]
    public async Task<IActionResult> ValidarRegistro(string registro)
    {
        if (string.IsNullOrWhiteSpace(registro))
        {
            return BadRequest(new
            {
                mensaje = "Debe ingresar un numero de registro"
            });
        }

        var resultado = await _service.ValidarRegistroAsync(registro);

        if (resultado == null)
        {
            return NotFound(new
            {
                mensaje = "Registro academico no encontrado"
            });
        }

        return Ok(resultado);
    }

    // 6. Buscar alumnos por nivel.
    [HttpGet("nivel/{nivel}")]
    public async Task<IActionResult> BuscarPorNivel(int nivel)
    {
        try
        {
            return Ok(await _service.BuscarPorNivelAsync(nivel));
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new
            {
                mensaje = ex.Message
            });
        }
    }

    // 7. Buscar alumnos por programa academico.
    [HttpGet("programa/{programa}")]
    public async Task<IActionResult> BuscarPorPrograma(string programa)
    {
        try
        {
            return Ok(
                await _service.BuscarPorProgramaAsync(programa));
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new
            {
                mensaje = ex.Message
            });
        }
    }

    // 8. Listar alumnos egresados.
    [HttpGet("egresados")]
    public async Task<IActionResult> ObtenerEgresados()
    {
        return Ok(await _service.ObtenerEgresadosAsync());
    }

    // 9. Buscar alumnos por nota minima.
    [HttpGet("nota/{nota}")]
    public async Task<IActionResult> BuscarPorNota(decimal nota)
    {
        try
        {
            return Ok(await _service.BuscarPorNotaAsync(nota));
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new
            {
                mensaje = ex.Message
            });
        }
    }

    // 10. Generar estadistica academica.
    [HttpGet("estadistica")]
    public async Task<IActionResult> ObtenerEstadistica()
    {
        return Ok(await _service.ObtenerEstadisticaAsync());
    }
}