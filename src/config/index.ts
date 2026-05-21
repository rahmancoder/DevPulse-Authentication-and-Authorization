// ALL environment configuratiuon will be here

import { env } from "process";

import dotenv from "dotenv";
dotenv.config({ quiet: true });

const config = {

    port: env.PORT as string,
    connection_string: env.DATABASE_URL as string,
    jwt_secret_key: env.JWT_SECRET_KEY as string,
};

export default config;