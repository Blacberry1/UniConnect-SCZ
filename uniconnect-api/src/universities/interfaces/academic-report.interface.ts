import { AcademicRecord } from './academic-record.interface';

import { AcademicSource } from './university-provider.interface';

export interface UniversityAvailability {
    universityId: string;
    status: 'AVAILABLE' | 'UNAVAILABLE';
    count: number | null;
    message?: string;
}

export interface AcademicReport {
    source: AcademicSource;
    complete: boolean;
    records: AcademicRecord[];
    providers: UniversityAvailability[];
}
