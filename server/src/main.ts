import { ValidationPipe } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import cookieParser from 'cookie-parser'
import { AppModule } from './app.module'

async function bootstrap() {
  const app = await NestFactory.create(AppModule)
  const clientOrigin = process.env.CLIENT_ORIGIN ?? 'http://localhost:5173'

  app.setGlobalPrefix('api')
  app.use(cookieParser())
  app.enableCors({
    origin: clientOrigin,
    credentials: true,
  })
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  )

  await app.listen(process.env.PORT ?? 3000)
}

bootstrap()
