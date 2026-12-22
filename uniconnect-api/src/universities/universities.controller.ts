import { Controller, Get } from '@nestjs/common';

import { UniversitiesService } from './universities.service';

import { AcademicRecord } from './interfaces/academic-record.interface';

import { AcademicReport } from './interfaces/academic-report.interface';

@Controller('universities')
export class UniversitiesController {

    constructor(
        private readonly universitiesService: UniversitiesService,
    ) {}

    @Get('students')
    findAll(): Promise<AcademicRecord[]> {
        return this.universitiesService.findAll();
    }

    @Get('students/demo/memory')
    findMemory(): Promise<AcademicRecord[]> {
        return this.universitiesService.findAll('memory');
    }

    @Get('students/report')
    findReport(): Promise<AcademicReport> {
        return this.universitiesService.findReport();
    }

    @Get('students/demo/memory/report')
    findMemoryReport(): Promise<AcademicReport> {
        return this.universitiesService.findReport('memory');
    }
}
