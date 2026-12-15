export interface AcademicRecord {
    universityId: string;
    enrolment: string;
    document: string;
    fullname: string;
    program: string;
    semester: number | null;
    AcademicYear: number | null;
    average: number;
    status: 'ACTIVE' | 'INACTIVE' | 'GRADUATED';
}