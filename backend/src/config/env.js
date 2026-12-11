import dotenv from "dotenv"
import path from "path"
import { fileURLToPath } from "url"

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const rawUri = process.env.DATABASE_URL || process.env.MYSQL_URL || process.env.DB_URL || "";

let parsedUri = null;
if (rawUri) {
    try {
        parsedUri = new URL(rawUri);
    } catch (err) {
        console.warn("Invalid DATABASE_URL / MYSQL_URL provided, falling back to DB_* env vars.");
    }
}

const dbHost = parsedUri ? parsedUri.hostname : (process.env.DB_HOST || "localhost");
const dbPort = parsedUri && parsedUri.port ? Number(parsedUri.port) : Number(process.env.DB_PORT || 3306);
const dbUser = parsedUri ? decodeURIComponent(parsedUri.username) : (process.env.DB_USER || "root");
const dbPass = parsedUri ? decodeURIComponent(parsedUri.password) : (process.env.DB_PASS || "");
const dbName = parsedUri && parsedUri.pathname && parsedUri.pathname !== "/"
    ? parsedUri.pathname.replace(/^\//, "")
    : (process.env.DB_NAME || "investor_fund_collection");

const isLocalHost = dbHost === "localhost" || dbHost === "127.0.0.1" || dbHost === "::1";
const sslParam = parsedUri ? (parsedUri.searchParams.get("ssl-mode") || parsedUri.searchParams.get("sslmode") || "") : "";
const dbSsl = process.env.DB_SSL !== undefined
    ? process.env.DB_SSL === "true" || process.env.DB_SSL === "1"
    : (!isLocalHost || sslParam.toUpperCase() === "REQUIRED" || sslParam.toLowerCase() === "true");

export const config = {
    port: Number(process.env.PORT || 4000),
    db: {
        dbHost,
        dbPort,
        dbUser,
        dbPass,
        dbName,
        dbSsl,
        dbSslCa: process.env.DB_SSL_CA || ""
    },
    jwt: {
        accessTokenSecret: process.env.JWT_ACCESS_SECRET || "ifc_default_secret_change_in_prod",
        accessTokenExpiry: process.env.JWT_ACCESS_EXPIRY || "7d"
    },
    investorId: {
        prefix: process.env.INVESTOR_ID_PREFIX || "IFC",
        suffix: process.env.INVESTOR_ID_SUFFIX || "HT"
    }
}
