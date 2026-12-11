ALTER TABLE "User"
  ADD COLUMN "emailVerificationAttempts" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "passwordResetAttempts" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "telegramChatId" VARCHAR(32),
  ADD COLUMN "telegramLinkToken" TEXT,
  ADD COLUMN "telegramLinkExpires" TIMESTAMP(3),
  ADD COLUMN "authVersion" INTEGER NOT NULL DEFAULT 0;

CREATE UNIQUE INDEX "User_telegramChatId_key" ON "User"("telegramChatId");
CREATE UNIQUE INDEX "User_telegramLinkToken_key" ON "User"("telegramLinkToken");
