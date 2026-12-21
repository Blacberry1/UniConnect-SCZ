import { Injectable, BadGatewayException } from '@nestjs/common';
import { AcademicRecord } from '../interfaces/academic-record.interface';
import type { UniversityProvider, AcademicSource } from '../interfaces/university-provider.interface';

interface StudentB {
    student_code: string;
    identity_number: string;
    First_name: string;
    Last_name: string;
    program: string;
    'Academic Level': number;
    gpa: number;
    academic_status: number;
}

@Injectable()
export class UniversityBAdapter implements UniversityProvider {

    readonly universityId = 'B';

    private readonly baseUrl =
        process.env.UNIVERSITY_B_URL || 'http://127.0.0.1:3002';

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

            const students = await response.json() as StudentB[];

            return students.map(student => this.transform(student));

        } catch {
            throw new BadGatewayException(
                'No se pudo obtener información de Universidad B',
            );
        }
    }

    private transform(student: StudentB): AcademicRecord {
        return {
            universityId: this.universityId,
            enrolment: student.student_code,
            document: student.identity_number,
            fullname: `${student.First_name} ${student.Last_name}`,
            program: student.program,
            semester: student['Academic Level'],
            AcademicYear: null,
            average: student.gpa * 5,
            status: this.transformStatus(student.academic_status),
        };
    }

    private transformStatus(
        status: number,
    ): AcademicRecord['status'] {

        switch (status) {
            case 0:
                return 'INACTIVE';

            case 1:
                return 'ACTIVE';

            case 2:
                return 'GRADUATED';

            default:
                throw new Error('Estado académico desconocido');
        }
    }
}