// MongoDB TTL indekslari o'rniga: npm run db:cleanup (cron/scheduler orqali muntazam ishga tushiring)
//  - Notification: 90 kundan eskilari
//  - RefreshToken: muddati tugaganlari
import { connectDB, disconnectDB, prisma } from '../config/db.js';

const NOTIFICATION_TTL_DAYS = 90;

try {
  await connectDB();
  const cutoff = new Date(Date.now() - NOTIFICATION_TTL_DAYS * 24 * 3600 * 1000);
  const notifications = await prisma.notification.deleteMany({ where: { createdAt: { lt: cutoff } } });
  const tokens = await prisma.refreshToken.deleteMany({ where: { expiresAt: { lt: new Date() } } });
  console.log(`🧹 O‘chirildi: ${notifications.count} bildirishnoma, ${tokens.count} refresh token`);
  await disconnectDB();
  process.exit(0);
} catch {
  process.exit(1);
}
