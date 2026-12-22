import {
    Inject,
    Injectable,
    Logger,
    ServiceUnavailableException,
} from '@nestjs/common';

import { AcademicRecord } from './interfaces/academic-record.interface';

import {
    AcademicReport,
    UniversityAvailability,
} from './interfaces/academic-report.interface';

import {
    UNIVERSITY_PROVIDERS,
    type UniversityProvider,
    type AcademicSource,
} from './interfaces/university-provider.interface';

@Injectable()
export class UniversitiesService {

    private readonly logger = new Logger(UniversitiesService.name);

    private readonly timeoutMs = 5000;

    constructor(
        @Inject(UNIVERSITY_PROVIDERS)
        private readonly providers: UniversityProvider[],
    ) {}

    private async loadProvider(
        provider: UniversityProvider,
        source: AcademicSource,
    ): Promise<AcademicRecord[]> {

        let timer: ReturnType<typeof setTimeout> | undefined;

        const timeout = new Promise<never>((_, reject) => {
            timer = setTimeout(() => {
                reject(new Error('Tiempo de espera agotado'));
            }, this.timeoutMs);
        });

        try {
            return await Promise.race([
                Promise.resolve().then(() => provider.findAll(source)),
                timeout,
            ]);
        } finally {
            if (timer !== undefined) {
                clearTimeout(timer);
            }
        }
    }

    async findReport(
        source: AcademicSource = 'database',
    ): Promise<AcademicReport> {

        const results = await Promise.allSettled(
            this.providers.map(provider =>
                this.loadProvider(provider, source),
            ),
        );

        const records: AcademicRecord[] = [];
        const providers: UniversityAvailability[] = [];

        results.forEach((result, index) => {

            const provider = this.providers[index];

            if (result.status === 'fulfilled') {

                records.push(...result.value);

                providers.push({
                    universityId: provider.universityId,
                    status: 'AVAILABLE',
                    count: result.value.length,
                });

            } else {

                this.logger.warn(
                    `Universidad ${provider.universityId} no disponible (${source})`,
                );

                providers.push({
                    universityId: provider.universityId,
                    status: 'UNAVAILABLE',
                    count: null,
                    message: 'Fuente academica temporalmente no disponible.',
                });
            }
        });

        return {
            source,
            complete: providers.length > 0
                && providers.every(
                    provider => provider.status === 'AVAILABLE',
                ),
            records,
            providers,
        };
    }

    async findAll(
        source: AcademicSource = 'database',
    ): Promise<AcademicRecord[]> {

        const report = await this.findReport(source);

        if (!report.providers.some(
            provider => provider.status === 'AVAILABLE',
        )) {
            throw new ServiceUnavailableException(
                'Ninguna universidad se encuentra disponible.',
            );
        }

        return report.records;
    }
}
