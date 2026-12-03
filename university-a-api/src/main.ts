import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';

async function bootstrap() {

  // Configuración de la instrumentación de monitoreo.
  // const app = await NestFactory.create(AppModule, {
  //   instrument: ObserveInstrument,
  // });

  const aplicacion = await NestFactory.create(AppModule);

  aplicacion.setGlobalPrefix('api');

  await aplicacion.listen(process.env.PORT ?? 3001);

  console.log('Universidad A API iniciada');
  console.log(await aplicacion.getUrl());
}

bootstrap();