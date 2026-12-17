import fs from 'fs';
import path from 'path';
import postgres from 'postgres';

const sql = postgres(process.env.POSTGRES_URL, { ssl: 'require' });

async function main() {
  try {
    const regionSqlPath = path.join(process.cwd(), 'scripts', 'region.sql');
    const alterSqlPath = path.join(
      process.cwd(),
      'scripts',
      'alter-customers-users.sql',
    );

    console.log('1. Menjalankan scripts/region.sql ...');
    const regionSql = fs.readFileSync(regionSqlPath, 'utf8');
    await sql.unsafe(regionSql);

    console.log('2. Menjalankan scripts/alter-customers-users.sql ...');
    const alterSql = fs.readFileSync(alterSqlPath, 'utf8');
    await sql.unsafe(alterSql);

    const [{ count: provinceCount }] = await sql`
      SELECT COUNT(*)::int AS count FROM region WHERE level = 'province'
    `;
    const [{ count: cityCount }] = await sql`
      SELECT COUNT(*)::int AS count FROM region WHERE level = 'city'
    `;

    console.log(
      `Migrasi selesai! Total Provinsi: ${provinceCount}, Total Kab/Kota: ${cityCount}`,
    );
  } catch (error) {
    console.error('Gagal menjalankan migrasi:', error);
    process.exitCode = 1;
  } finally {
    await sql.end();
  }
}

main();
