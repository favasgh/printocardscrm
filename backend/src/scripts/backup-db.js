import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../../../.env') });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/printo_erp';

async function performBackup() {
  console.log('📦 Starting PRINTO ERP-CRM Automated Database Backup...');
  console.log(`Connecting to: ${MONGODB_URI}`);

  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✓ Connected to MongoDB');

    const backupDir = path.join(__dirname, '../../backups');
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const targetDir = path.join(backupDir, `backup-${timestamp}`);
    fs.mkdirSync(targetDir);

    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log(`Found ${collections.length} collections to snapshot.`);

    let totalDocs = 0;
    for (const col of collections) {
      const colName = col.name;
      const data = await mongoose.connection.db.collection(colName).find({}).toArray();
      const filePath = path.join(targetDir, `${colName}.json`);
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
      totalDocs += data.length;
      console.log(`  ✓ Dumped ${colName} (${data.length} documents)`);
    }

    // Write backup metadata manifest
    const manifest = {
      backupDate: new Date().toISOString(),
      database: mongoose.connection.db.databaseName,
      collectionsCount: collections.length,
      totalDocuments: totalDocs,
      system: 'PRINTO ERP-CRM ISO 9001:2015 Backup Engine'
    };
    fs.writeFileSync(path.join(targetDir, 'backup-manifest.json'), JSON.stringify(manifest, null, 2));

    console.log(`\n🎉 Backup successfully created at: ${targetDir}`);
    console.log(`Total Documents Archived: ${totalDocs}`);

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Backup Failed:', error);
    process.exit(1);
  }
}

performBackup();
