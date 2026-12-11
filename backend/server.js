import app from "./src/app.js";
import pool from "./src/db/db.js";
import { config } from "./src/config/env.js";
import { runMigration } from "./src/db/migrate.js";

const startServer = async () => {
    try {
        const PORT = config.port
        await pool.query("SELECT 1");
        console.log("DB connection success")
        await runMigration();
        app.listen(PORT, () => {
            console.log(`We are live on http://localhost:${PORT}`)
        })
    } catch (error) {
        console.error("Failed to start server:", error);
        process.exit(1);
    }
}

startServer()
