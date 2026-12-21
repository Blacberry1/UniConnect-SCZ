import { Module } from '@nestjs/common';

import { UniversitiesController } from './universities.controller';
import { UniversitiesService } from './universities.service';

import { UniversityAAdapter } from './adapters/university-a-adapter';
import { UniversityBAdapter } from './adapters/university-b-adapter';
import { UniversityCAdapter } from './adapters/university-c-adapter';

import { UNIVERSITY_PROVIDERS } from './interfaces/university-provider.interface';

@Module({
    controllers: [UniversitiesController],

    providers: [
        UniversitiesService,

        UniversityAAdapter,
        UniversityBAdapter,
        UniversityCAdapter,

        {
            provide: UNIVERSITY_PROVIDERS,

            useFactory: (
                universityA: UniversityAAdapter,
                universityB: UniversityBAdapter,
                universityC: UniversityCAdapter,
            ) => [
                universityA,
                universityB,
                universityC,
            ],

            inject: [
                UniversityAAdapter,
                UniversityBAdapter,
                UniversityCAdapter,
            ],
        },
    ],
})
export class UniversitiesModule {}
