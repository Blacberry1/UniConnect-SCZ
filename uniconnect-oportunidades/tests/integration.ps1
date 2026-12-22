$ErrorActionPreference = "Stop"

$api = "http://127.0.0.1:3004/api"
$central = "http://127.0.0.1:3000/api/universities/students"

$passed = 0

function Test-Ok($condition, $message) {
    if (-not $condition) {
        throw "FALLO: $message"
    }

    $script:passed++
    Write-Host "[OK] $message" -ForegroundColor Green
}

function Request-Api($method, $url, $body = $null) {

    $params = @{
        Uri = $url
        Method = $method
        ErrorAction = "Stop"
    }

    if ($null -ne $body) {
        $params.ContentType = "application/json"
        $params.Body = $body | ConvertTo-Json -Depth 5
    }

    Invoke-RestMethod @params
}

function Expect-Error($method, $url, $body, $expected, $message) {

    $code = $null

    try {
        $null = Request-Api $method $url $body
    }
    catch {
        if ($null -eq $_.Exception.Response) {
            throw
        }

        $code = [int]$_.Exception.Response.StatusCode
    }

    Test-Ok ($code -eq $expected) "$message (HTTP $expected)"
}

Write-Host "`n=== PRUEBAS UNICONNECT SCZ ===" -ForegroundColor Cyan

$report = Request-Api GET "$central/report"

Test-Ok ($report.complete -eq $true) "Tres universidades disponibles"

Test-Ok ($report.records.Count -eq 15) "15 estudiantes consolidados"

$memory = Request-Api GET "$central/demo/memory/report"

Test-Ok ($memory.records.Count -eq 15) "15 estudiantes en memoria"

$health = Request-Api GET "$api/health"

Test-Ok ($health.status -eq "ok") "API de oportunidades activa"

Write-Host "`n=== CRUD Y REPOSITORY ===" -ForegroundColor Cyan

$tag = [Guid]::NewGuid().ToString("N").Substring(0, 8)

$testOpportunity = @{
    title = "QA CRUD $tag"
    company = "Empresa Demo"
    area = "Tecnologia"
    description = "Registro temporal de prueba"
    kind = "PRACTICE"
    min_average = 70
    min_semester = 5
    status = "OPEN"
}

$created = Request-Api POST "$api/opportunities" $testOpportunity

Test-Ok ($created.id -gt 0) "POST registra oportunidad"

$found = Request-Api GET "$api/opportunities/$($created.id)"

Test-Ok ($found.title -eq $testOpportunity.title) "GET recupera oportunidad"

$testOpportunity.title = "QA CRUD actualizado $tag"

$updated = Request-Api PUT "$api/opportunities/$($created.id)" $testOpportunity

Test-Ok ($updated.title -eq $testOpportunity.title) "PUT modifica oportunidad"

$null = Request-Api DELETE "$api/opportunities/$($created.id)"

Expect-Error GET "$api/opportunities/$($created.id)" $null 404 "DELETE elimina oportunidad"

Write-Host "`n=== STRATEGY ===" -ForegroundColor Cyan

$practice = @{
    title = "Practica QA $tag"
    company = "Empresa Demo"
    area = "Desarrollo de software"
    description = "Oportunidad de demostracion para pruebas integrales"
    kind = "PRACTICE"
    min_average = 70
    min_semester = 5
    status = "OPEN"
}

$practice = Request-Api POST "$api/opportunities" $practice

$studentA = $report.records |
    Where-Object {
        $_.universityId -eq "A" -and
        $_.status -eq "ACTIVE" -and
        $_.average -ge 70 -and
        $_.semester -ge 5
    } |
    Select-Object -First 1

$studentC = $report.records |
    Where-Object {
        $_.universityId -eq "C" -and
        $_.status -eq "ACTIVE" -and
        $_.average -ge 70 -and
        $_.AcademicYear -ge 3
    } |
    Select-Object -First 1

$graduate = $report.records |
    Where-Object {
        $_.status -eq "GRADUATED" -and
        $_.average -ge 65
    } |
    Select-Object -First 1

if (-not $studentA -or -not $studentC -or -not $graduate) {
    throw "No se encontraron los datos academicos requeridos."
}

$bodyA = @{
    opportunity_id = $practice.id
    university_id = "A"
    enrolment = $studentA.enrolment
}

$bodyC = @{
    opportunity_id = $practice.id
    university_id = "C"
    enrolment = $studentC.enrolment
}

$bodyGraduate = @{
    opportunity_id = $practice.id
    university_id = $graduate.universityId
    enrolment = $graduate.enrolment
}

$resultA = Request-Api POST "$api/eligibility/check" $bodyA

Test-Ok (
    $resultA.eligible -and
    $resultA.strategy -eq "PracticeEligibilityStrategy"
) "Strategy permite estudiante UPSA elegible"

$resultC = Request-Api POST "$api/eligibility/check" $bodyC

Test-Ok ($resultC.eligible) "Strategy permite estudiante UPDS por anio academico"

$resultGraduate = Request-Api POST "$api/eligibility/check" $bodyGraduate

Test-Ok (-not $resultGraduate.eligible) "Strategy rechaza graduado para practica"

$job = Request-Api POST "$api/opportunities" @{
    title = "Oferta laboral QA $tag"
    company = "Empresa Demo"
    area = "Tecnologia"
    description = "Oferta temporal para verificar Strategy"
    kind = "JOB"
    min_average = 65
    min_semester = 0
    status = "OPEN"
}

$jobBody = @{
    opportunity_id = $job.id
    university_id = $graduate.universityId
    enrolment = $graduate.enrolment
}

$resultJob = Request-Api POST "$api/eligibility/check" $jobBody

Test-Ok (
    $resultJob.eligible -and
    $resultJob.strategy -eq "JobEligibilityStrategy"
) "Strategy permite graduado para oferta laboral"
$null = Request-Api DELETE "$api/opportunities/$($job.id)"

Write-Host "`n=== POSTULACIONES Y STATE ===" -ForegroundColor Cyan

Expect-Error POST "$api/applications" $bodyGraduate 422 "Bloquea postulacion no elegible"

$appA = Request-Api POST "$api/applications" $bodyA

Test-Ok ($appA.status -eq "PENDING") "Registra postulacion pendiente"

Expect-Error POST "$api/applications" $bodyA 409 "Bloquea postulacion duplicada"

$appC = Request-Api POST "$api/applications" $bodyC

Test-Ok ($appC.status -eq "PENDING") "Registra postulacion UPDS"

Expect-Error PATCH "$api/applications/$($appA.id)/status" @{
    action = "APPROVE"
} 409 "Bloquea aprobacion sin revision"

$review = Request-Api PATCH "$api/applications/$($appA.id)/status" @{
    action = "REVIEW"
}

Test-Ok ($review.status -eq "REVIEW") "State cambia de pendiente a revision"

$approved = Request-Api PATCH "$api/applications/$($appA.id)/status" @{
    action = "APPROVE"
}

Test-Ok ($approved.status -eq "APPROVED") "State aprueba solicitud revisada"

Expect-Error PATCH "$api/applications/$($appA.id)/status" @{
    action = "REJECT"
} 409 "Bloquea cambios en solicitud aprobada"

$rejected = Request-Api PATCH "$api/applications/$($appC.id)/status" @{
    action = "REJECT"
}

Test-Ok ($rejected.status -eq "REJECTED") "State permite rechazar solicitud pendiente"

Expect-Error PATCH "$api/applications/$($appC.id)/status" @{
    action = "REVIEW"
} 409 "Bloquea cambios en solicitud rechazada"

Expect-Error DELETE "$api/opportunities/$($practice.id)" $null 409 "Repository protege oportunidad con postulaciones"

$practiceUpdate = @{
    title = $practice.title
    company = $practice.company
    area = $practice.area
    description = $practice.description
    kind = $practice.kind
    min_average = $practice.min_average
    min_semester = $practice.min_semester
    status = "CLOSED"
}

$closed = Request-Api PUT "$api/opportunities/$($practice.id)" $practiceUpdate

Test-Ok ($closed.status -eq "CLOSED") "Permite cerrar oportunidad"

Expect-Error POST "$api/applications" $bodyA 422 "Bloquea postulaciones a oportunidad cerrada"

$saved = Request-Api GET "$api/applications/$($appA.id)"

Test-Ok ($saved.status -eq "APPROVED") "Repository conserva estado aprobado"

Write-Host "`n=== RESULTADO FINAL ===" -ForegroundColor Cyan

Write-Host "Pruebas superadas: $passed" -ForegroundColor Green
Write-Host "Oportunidad QA: $($practice.id)"
Write-Host "Postulacion aprobada: $($appA.id)"
Write-Host "Postulacion rechazada: $($appC.id)"
