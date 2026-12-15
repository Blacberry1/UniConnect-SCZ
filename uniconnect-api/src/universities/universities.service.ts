import { Inject, Injectable } from '@nestjs/common';
import { AcademicRecord } from './interfaces/academic-record.interface';
import {
    UNIVERSITY_PROVIDERS,
    type UniversityProvider,
} from './interfaces/university-provider.interface';

@Injectable()
export class UniversitiesService {

    constructor(
        @Inject(UNIVERSITY_PROVIDERS)
        private readonly providers: UniversityProvider[],
    ) {}

    async findAll(): Promise<AcademicRecord[]> {

        const records = await Promise.all(
            this.providers.map(provider => provider.findAll()),
        );

        return records.flat();
    }
}