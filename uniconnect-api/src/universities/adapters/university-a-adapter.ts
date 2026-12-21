import { Injectable, BadGatewayException } from '@nestjs/common';
import { AcademicRecord } from '../interfaces/academic-record.interface';
import type { UniversityProvider, AcademicSource } from '../interfaces/university-provider.interface';

interface StudentA {
    id: number;
    matricula: string;
    documento: string;
    nombres: string;
    apellidos: string;
    carrera: string;
    semestre: number;
    promedio: number;
    estado: 'ACTIVO' | 'INACTIVO' | 'GRADUADO';
}

@Injectable()
export class UniversityAAdapter implements UniversityProvider {

    readonly universityId = 'A';

    private readonly baseUrl =
        process.env.UNIVERSITY_A_URL || 'http://127.0.0.1:3001';

    async findAll(source: AcademicSource = 'database'): Promise<AcademicRecord[]> {
        try {
            const endpoint = source === 'memory' ? '/api/students/demo/memory' : '/api/students';
            const response = await fetch(
                `${this.baseUrl}${endpoint}`,
                {
                    signal: AbortSignal.timeout(5000),
                },
            );

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const students = await response.json() as StudentA[];

            return students.map(student => this.transform(student));

        } catch {
            throw new BadGatewayException(
                'No se pudo obtener información de Universidad A',
            );
        }
    }

    private transform(student: StudentA): AcademicRecord {
        return {
            universityId: this.universityId,
            enrolment: student.matricula,
            document: student.documento,
            fullname: `${student.nombres} ${student.apellidos}`,
            program: student.carrera,
            semester: student.semestre,
            AcademicYear: null,
            average: student.promedio,
            status: this.transformStatus(student.estado),
        };
    }

    private transformStatus(
        estado: StudentA['estado'],
    ): AcademicRecord['status'] {

        switch (estado) {
            case 'ACTIVO':
                return 'ACTIVE';

            case 'INACTIVO':
                return 'INACTIVE';

            case 'GRADUADO':
                return 'GRADUATED';

            default:
                throw new Error('Estado académico desconocido');
        }
    }
}