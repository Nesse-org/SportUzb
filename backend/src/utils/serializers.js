const HIDDEN = new Set([
  'password', 'emailVerificationToken', 'emailVerificationExpires', 'passwordResetToken', 'passwordResetExpires',
  'emailVerificationAttempts', 'passwordResetAttempts', 'telegramChatId', 'telegramLinkToken', 'telegramLinkExpires',
  'authVersion',
  'avatarUrl', 'avatarPublicId',
]);

/**
 * Prisma User → oldingi (Mongoose toJSON) bilan bir xil API shakli:
 * parol/tokenlar yo'q, avatar: { url, publicId }, fullName, bo'sh (null) maydonlar tushirib qoldiriladi.
 */
export function toUserJSON(user) {
  if (!user) return user;
  const out = {};
  for (const [k, v] of Object.entries(user)) {
    if (!HIDDEN.has(k) && v !== null && v !== undefined) out[k] = v;
  }
  out.avatar = {
    ...(user.avatarUrl && { url: user.avatarUrl }),
    ...(user.avatarPublicId && { publicId: user.avatarPublicId }),
  };
  out.fullName = `${user.firstName} ${user.lastName}`;
  return out;
}
