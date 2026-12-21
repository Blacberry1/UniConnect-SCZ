import { AcademicRecord } from './academic-record.interface';

export const UNIVERSITY_PROVIDERS = Symbol('UNIVERSITY_PROVIDERS');

export type AcademicSource = 'database' | 'memory';

export interface UniversityProvider {

    readonly universityId: string;

    findAll(source?: AcademicSource): Promise<AcademicRecord[]>;
}