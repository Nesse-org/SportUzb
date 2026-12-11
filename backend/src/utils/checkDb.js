// PostgreSQL ulanishini tekshirish: npm run db:check
import { connectDB, disconnectDB, prisma } from '../config/db.js';

try {
  await connectDB();
  const rows = await prisma.$queryRaw`
    SELECT table_name FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name <> '_prisma_migrations' ORDER BY table_name`;
  const names = rows.map((r) => r.table_name);
  console.log('✅ Ping muvaffaqiyatli');
  console.log(`✅ Jadvallar (${names.length}): ${names.join(', ') || '— yo‘q (npm run db:deploy ni ishga tushiring)'}`);
  await disconnectDB();
  process.exit(0);
} catch {
  process.exit(1);
}
