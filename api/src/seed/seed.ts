import { NestFactory } from "@nestjs/core";
import { AppModule } from "../app.module";
import { SeedModule } from "./seed.module";
import { SeedService } from "./seed.service";

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const seedModule = app.select(SeedModule);
  const seedService = seedModule.get(SeedService);

  try {
    await seedService.seed();
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  } finally {
    await app.close();
  }
}

bootstrap();
