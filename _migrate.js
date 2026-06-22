require('dotenv').config();
const fs = require('fs');
const path = require('path');
const db = require('./db');

async function migrate() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('MONGODB_URI environment variable is required');
    process.exit(1);
  }
  await db.connect(uri);

  const filePath = path.join(__dirname, 'data', 'trades.json');
  if (!fs.existsSync(filePath)) {
    console.log('No trades.json found, nothing to migrate');
    return;
  }
  const raw = fs.readFileSync(filePath, 'utf-8');
  const trades = JSON.parse(raw);
  if (!trades.length) {
    console.log('No trades to migrate');
    return;
  }
  console.log(`Migrating ${trades.length} trades...`);
  for (const t of trades) {
    t.date = new Date(t.date);
    await db.create(t);
  }
  console.log('Migration complete');
  process.exit(0);
}

migrate().catch(err => {
  console.error('Migration failed:', err.message);
  process.exit(1);
});
