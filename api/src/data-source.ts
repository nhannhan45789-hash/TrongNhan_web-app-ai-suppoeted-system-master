import { DataSourceOptions } from "typeorm";
import { ConfigService } from "@nestjs/config";

type DatabaseType =
  | "mysql"
  | "mariadb"
  | "postgres"
  | "cockroachdb"
  | "sqlite"
  | "better-sqlite3"
  | "mssql"
  | "oracle"
  | "mongodb";

export const createDataSource = (
  configService: ConfigService,
): DataSourceOptions => {
  const dbType = configService.get<string>("DB_TYPE", "mysql") as DatabaseType;

  // Validate database type
  const validTypes: DatabaseType[] = [
    "mysql",
    "mariadb",
    "postgres",
    "cockroachdb",
    "sqlite",
    "better-sqlite3",
    "mssql",
    "oracle",
    "mongodb",
  ];
  if (!validTypes.includes(dbType)) {
    throw new Error(
      `Invalid DB_TYPE: ${dbType}. Must be one of: ${validTypes.join(", ")}`,
    );
  }

  const dbConfig = {
    type: dbType,
    host: configService.get<string>("DB_HOST"),
    port: +configService.get<number>("DB_PORT")!,
    username: configService.get<string>("DB_USERNAME"),
    password: configService.get<string>("DB_PASSWORD"),
    database: configService.get<string>("DB_DATABASE"),
    synchronize: configService.get("APP_ENV") === "development",
    logging: configService.get<boolean>("DB_LOGGING"),
    entities: [__dirname + "/**/**/*.entity{.ts,.js}"],
    migrations: [__dirname + "/migrations/**/*{.ts,.js}"],
  } as DataSourceOptions;

  console.log("Database config:", dbConfig);
  return dbConfig;
};
