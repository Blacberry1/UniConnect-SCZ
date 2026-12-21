import { Injectable, BadGatewayException } from '@nestjs/common';

import { AcademicRecord } from '../interfaces/academic-record.interface';
import type { UniversityProvider, AcademicSource } from '../interfaces/university-provider.interface';

interface StudentC {
    id: number;
    registration_code: string;
    national_id: string;
    given_names: string;
    family_names: string;
    degree_name: string;
    year_of_study: number;
    grade_average: number;
    record_state: 'CURRENT' | 'NOT_CURRENT' | 'DEGREE_AWARDED';
}

@Injectable()
export class UniversityCAdapter implements UniversityProvider {

    readonly universityId = 'C';

    private readonly baseUrl =
        process.env.UNIVERSITY_C_URL || 'http://127.0.0.1:3003';

    async findAll(source: AcademicSource = 'database'): Promise<AcademicRecord[]> {

        try {
            const endpoint = source === 'memory' ? '/api/students/demo/memory' : '/api/students';
            const response = await fetch(
                `${this.baseUrl}${endpoint}`,
                {
                    headers: {
                        Accept: 'application/json',
                    },
                    signal: AbortSignal.timeout(5000),
                },
            );

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const students = await response.json() as StudentC[];

            if (!Array.isArray(students)) {
                throw new Error('Formato de respuesta incorrecto');
            }

            return students.map(student => this.transform(student));

        } catch {

            throw new BadGatewayException(
                'No se pudo obtener informacion de Universidad C',
            );
        }
    }

    private transform(student: StudentC): AcademicRecord {

        if (!Number.isInteger(student.year_of_study) ||
            student.year_of_study < 1 ||
            !Number.isFinite(student.grade_average) ||
            student.grade_average < 0 ||
            student.grade_average > 100) {
            throw new Error('Registro academico invalido');
        }

        return {
            universityId: this.universityId,
            enrolment: student.registration_code,
            document: student.national_id,
            fullname: `${student.given_names} ${student.family_names}`,
            program: student.degree_name,
            semester: null,
            AcademicYear: student.year_of_study,
            average: student.grade_average,
            status: this.transformStatus(student.record_state),
        };
    }

    private transformStatus(
        status: StudentC['record_state'],
    ): AcademicRecord['status'] {

        switch (status) {
            case 'CURRENT':
                return 'ACTIVE';

            case 'NOT_CURRENT':
                return 'INACTIVE';

            case 'DEGREE_AWARDED':
                return 'GRADUATED';

            default:
                throw new Error('Estado academico desconocido');
        }
    }
}
