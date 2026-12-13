import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');

  app.useGlobalPipes(
    new  ValidationPipe ({
      whitelist:true,//Elimina automaticamente cualquier propiedad que el cliente envie y no este en el DTO
      forbidNonWhitelisted:true, //No solo ignora sino que rechaza toda la peticion y devuelve el http 400(Bad Request)
      transform:true,// Convierte los datos planos(JSON) en una instancia real de la clase DTO y trnasforma tipos primitivos de manera automatica
    }),
  );

  await app.listen(process.env.PORT ?? 3001);

  console.log('Universidad A API iniciada');
  console.log(await app.getUrl());
}

bootstrap();