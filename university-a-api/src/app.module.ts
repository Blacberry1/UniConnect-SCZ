
import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { StudentsModule } from './students/students.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    // Configuración de las variables de entorno.
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    // Seguimiento distribuido, registros correlacionados,
    // métricas de solicitudes, errores y alarmas.
    // Configuración de las credenciales de monitoreo.
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'universidad-a-api',
    }),

    // Conexión con la base de datos PostgreSQL.
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],

      useFactory: (config: ConfigService) => ({
        type: 'postgres',

        host: config.getOrThrow<string>('DB_HOST'),

        port: Number(
          config.getOrThrow<string>('DB_PORT'),
        ),

        username: config.getOrThrow<string>('DB_USERNAME'),

        password: config.getOrThrow<string>('DB_PASSWORD'),

        database: config.getOrThrow<string>('DB_DATABASE'),

        autoLoadEntities: true,

        synchronize:
          config.get<string>('DB_SYNCHRONIZE') === 'true',
      }),
    }),

    StudentsModule,
  ],

  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
