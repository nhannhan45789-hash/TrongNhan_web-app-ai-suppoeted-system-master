import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AuthModule } from "./auth/auth.module";
import { UserModule } from "./user/user.module";
import { CustomerModule } from "./customer/customer.module";
import { ConversationModule } from "./conversation/conversation.module";
import { MessageModule } from "./message/message.module";
import { SeedModule } from "./seed/seed.module";
import { createDataSource } from "./data-source";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ".env",
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => {
        return await createDataSource(configService);
      },
      inject: [ConfigService],
    }),
    AuthModule,
    UserModule,
    CustomerModule,
    ConversationModule,
    MessageModule,
    SeedModule,
  ],
})
export class AppModule {}
