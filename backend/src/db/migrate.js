import pool from "./db.js";

export async function runMigration() {
  console.log("Starting DB migration...");

  await pool.query(`
    CREATE TABLE IF NOT EXISTS investors (
      id                  INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      investor_id         VARCHAR(20)   NOT NULL UNIQUE,
      first_name          VARCHAR(100)  NOT NULL,
      last_name           VARCHAR(100)  NOT NULL,
      email               VARCHAR(191)  NOT NULL UNIQUE,
      whatsapp            VARCHAR(30)   NOT NULL,
      phone               VARCHAR(30)   NULL,
      pledge_range_label  VARCHAR(60)   NOT NULL,
      pledge_min          DECIMAL(12,2) NOT NULL,
      pledge_max          DECIMAL(12,2) NOT NULL,
      pledge_amount       DECIMAL(12,2) NOT NULL DEFAULT 0.00,
      preferred_language  VARCHAR(20)   NOT NULL DEFAULT 'English',
      is_investor         BOOLEAN NOT NULL DEFAULT FALSE,
      total_invested      DECIMAL(12,2) NOT NULL DEFAULT 0.00,
      created_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_email (email),
      INDEX idx_whatsapp (whatsapp),
      INDEX idx_phone (phone)
    ) ENGINE=InnoDB;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS investor_id_sequence (
      id            TINYINT UNSIGNED PRIMARY KEY DEFAULT 1,
      last_number   INT UNSIGNED NOT NULL
    ) ENGINE=InnoDB;
  `);

  await pool.query(`
    INSERT INTO investor_id_sequence (id, last_number)
    VALUES (1, 999)
    ON DUPLICATE KEY UPDATE id = id;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS investments (
      id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      investor_id VARCHAR(20) NOT NULL,
      reference_id VARCHAR(50) NOT NULL UNIQUE,
      pool_id VARCHAR(50) NOT NULL,
      pool_name VARCHAR(150) NOT NULL,
      amount DECIMAL(12,2) NOT NULL,
      apr DECIMAL(5,2) NOT NULL DEFAULT 14.20,
      term_months INT NOT NULL DEFAULT 6,
      estimated_yield DECIMAL(12,2) NOT NULL DEFAULT 0.00,
      payment_method VARCHAR(50) NOT NULL,
      payment_reference VARCHAR(100) NULL,
      covenant_number VARCHAR(50) NOT NULL,
      status VARCHAR(30) NOT NULL DEFAULT 'pending',
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_investor_id (investor_id),
      INDEX idx_status (status)
    ) ENGINE=InnoDB;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS saved_cards (
      id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      investor_id VARCHAR(20) NOT NULL,
      cardholder_name VARCHAR(100) NOT NULL,
      card_number_masked VARCHAR(25) NOT NULL,
      card_last4 VARCHAR(4) NOT NULL,
      card_brand VARCHAR(20) NOT NULL DEFAULT 'CARD',
      expiry_month_year VARCHAR(10) NOT NULL,
      billing_country VARCHAR(10) NOT NULL DEFAULT 'HT',
      is_default BOOLEAN NOT NULL DEFAULT FALSE,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_card_investor (investor_id)
    ) ENGINE=InnoDB;
  `);

  // Safely add pledge_amount and preferred_language columns to investors if missing
  const [cols] = await pool.query(`SHOW COLUMNS FROM investors`);
  const colNames = cols.map((c) => c.Field);
  if (!colNames.includes("pledge_amount")) {
    await pool.query(`ALTER TABLE investors ADD COLUMN pledge_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00 AFTER pledge_max`);
    await pool.query(`UPDATE investors SET pledge_amount = pledge_min WHERE pledge_amount = 0`);
  }
  if (!colNames.includes("preferred_language")) {
    await pool.query(`ALTER TABLE investors ADD COLUMN preferred_language VARCHAR(20) NOT NULL DEFAULT 'English' AFTER pledge_amount`);
  }
  await pool.query(`ALTER TABLE investors MODIFY COLUMN pledge_range_label VARCHAR(60) NOT NULL`);

  // Create investor_messages table for Email and WhatsApp inbox + communication history
  await pool.query(`
    CREATE TABLE IF NOT EXISTS investor_messages (
      id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      investor_id VARCHAR(20) NULL,
      sender_name VARCHAR(150) NOT NULL,
      sender_contact VARCHAR(191) NOT NULL,
      channel ENUM('email', 'whatsapp') NOT NULL DEFAULT 'email',
      direction ENUM('inbound', 'outbound') NOT NULL DEFAULT 'inbound',
      subject VARCHAR(255) NULL,
      body TEXT NOT NULL,
      is_read BOOLEAN NOT NULL DEFAULT FALSE,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_msg_channel (channel),
      INDEX idx_msg_investor (investor_id),
      INDEX idx_msg_read (is_read)
    ) ENGINE=InnoDB;
  `);

  // Create message_templates table for the admin blank Word-style templates notepad
  await pool.query(`
    CREATE TABLE IF NOT EXISTS message_templates (
      id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(150) NOT NULL,
      channel ENUM('email', 'whatsapp', 'both') NOT NULL DEFAULT 'both',
      subject VARCHAR(255) NULL,
      body TEXT NOT NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB;
  `);

  // Seed default templates if none exist
  const [tplRows] = await pool.query(`SELECT COUNT(*) AS cnt FROM message_templates`);
  if ((tplRows[0]?.cnt || 0) === 0) {
    await pool.query(`
      INSERT INTO message_templates (title, channel, subject, body) VALUES
      ('Complete Your Investment Proposal', 'both', 'Next Steps: Complete Your Investors Funds Collection Transfer', 'Dear Investor,\n\nThank you for submitting your investment proposal with Investors Funds Collection S.A. To complete your transfer, please log in using your Investor ID and select "Make Investment" from the toolbar.\n\nBest regards,\nInvestors Funds Collection S.A. Support'),
      ('WhatsApp Onboarding Follow-Up', 'whatsapp', 'WhatsApp Onboarding Follow-Up', 'Bonjour! This is Investors Funds Collection S.A. following up on your selected investment proposal. Please let us know if you need any assistance completing your transfer on the portal.')
    `);
  }

  // Seed sample inbound Email & WhatsApp messages if empty so admin inbox has realistic initial records
  const [msgRows] = await pool.query(`SELECT COUNT(*) AS cnt FROM investor_messages`);
  if ((msgRows[0]?.cnt || 0) === 0) {
    await pool.query(`
      INSERT INTO investor_messages (investor_id, sender_name, sender_contact, channel, direction, subject, body, is_read) VALUES
      ('IFC-1000-HT', 'Shivam Chandel', 'shivamsinghchandel031@gmail.com', 'email', 'inbound', 'Question regarding 90-day transfer confirmation', 'Hello team, I submitted my investment proposal and wanted to confirm when the sovereign transfer window closes.', 0),
      ('IFC-1001-HT', 'Jean Baptiste', '+50937123456', 'whatsapp', 'inbound', 'WhatsApp Inquiry', 'Bonjour, I registered on the home page with my tier selection. Can you send me the instructions to complete my transfer?', 0),
      ('IFC-1001-HT', 'Jean Baptiste', '+50937123456', 'whatsapp', 'outbound', 'Reply from Admin', 'Bonjour Jean! Welcome to Investors Funds Collection S.A. Please log in with ID IFC-1001-HT and open the Make Investment tab to complete your transfer.', 1)
    `);
  }

  console.log("Migration completed successfully.");
}

if (process.argv[1]?.endsWith("migrate.js")) {
  runMigration()
    .then(() => {
      console.log("Migration executed cleanly.");
      process.exit(0);
    })
    .catch((err) => {
      console.error("Migration failed:", err);
      process.exit(1);
    });
}
