import mysql2 from "mysql2/promise"
import { config } from "../config/env.js"

const poolConfig = {
    host: config.db.dbHost,
    port: config.db.dbPort || 3306,
    database: config.db.dbName,
    user: config.db.dbUser,
    password: config.db.dbPass,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0
};

if (config.db.dbSsl) {
    poolConfig.ssl = config.db.dbSslCa
        ? { ca: config.db.dbSslCa.replace(/\\n/g, "\n"), rejectUnauthorized: true }
        : { rejectUnauthorized: false };
}

export const pool = mysql2.createPool(poolConfig);

export default pool;
