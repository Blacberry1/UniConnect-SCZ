import { Inject, Injectable } from '@nestjs/common';

import { AcademicRecord } from './interfaces/academic-record.interface';

import {
    UNIVERSITY_PROVIDERS,
    type UniversityProvider,
    type AcademicSource,
} from './interfaces/university-provider.interface';

@Injectable()
export class UniversitiesService {

    constructor(
        @Inject(UNIVERSITY_PROVIDERS)
        private readonly providers: UniversityProvider[],
    ) {}

    async findAll(
        source: AcademicSource = 'database',
    ): Promise<AcademicRecord[]> {

        const records = await Promise.all(
            this.providers.map(provider => provider.findAll(source)),
        );

        return records.flat();
    }
}