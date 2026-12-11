-- Prisma schema ifodalay olmaydigan qoidalar (Mongoose validatsiyalari / indekslaridan ko'chirilgan)

-- Follow: o'ziga obuna bo'lib bo'lmaydi
ALTER TABLE "Follow" ADD CONSTRAINT "Follow_no_self_follow_chk" CHECK ("followerId" <> "followingId");

-- CoachInvitation: o'ziga taklif yo'q; bir juftlik uchun faqat bitta "pending" taklif
ALTER TABLE "CoachInvitation" ADD CONSTRAINT "CoachInvitation_no_self_chk" CHECK ("coachId" <> "athleteId");
CREATE UNIQUE INDEX "CoachInvitation_coachId_athleteId_pending_key" ON "CoachInvitation"("coachId", "athleteId") WHERE "status" = 'pending';

-- Competition: sana va yosh mantiqi
ALTER TABLE "Competition" ADD CONSTRAINT "Competition_deadline_before_date_chk" CHECK ("registrationDeadline" <= "date");
ALTER TABLE "Competition" ADD CONSTRAINT "Competition_end_after_start_chk" CHECK ("endDate" IS NULL OR "endDate" >= "date");
ALTER TABLE "Competition" ADD CONSTRAINT "Competition_age_range_chk" CHECK ("ageMin" IS NULL OR "ageMax" IS NULL OR "ageMin" <= "ageMax");
ALTER TABLE "Competition" ADD CONSTRAINT "Competition_counts_chk" CHECK ("participantsCount" >= 0 AND ("maxParticipants" IS NULL OR "maxParticipants" >= 1));

-- Hisoblagichlar manfiy bo'lmaydi
ALTER TABLE "User" ADD CONSTRAINT "User_counts_chk" CHECK ("followersCount" >= 0 AND "followingCount" >= 0 AND "postsCount" >= 0);
ALTER TABLE "Post" ADD CONSTRAINT "Post_counts_chk" CHECK ("likesCount" >= 0 AND "commentsCount" >= 0 AND "reportsCount" >= 0);

-- AthleteProfile chegaralari
ALTER TABLE "AthleteProfile" ADD CONSTRAINT "AthleteProfile_height_chk" CHECK ("heightCm" IS NULL OR "heightCm" BETWEEN 80 AND 260);
ALTER TABLE "AthleteProfile" ADD CONSTRAINT "AthleteProfile_experience_chk" CHECK ("experienceYears" BETWEEN 0 AND 60 AND "experienceLevel" IN ('beginner', 'amateur', 'semi-pro', 'professional'));
ALTER TABLE "CoachProfile" ADD CONSTRAINT "CoachProfile_experience_chk" CHECK ("experienceYears" BETWEEN 0 AND 60);

-- Achievement o'rni
ALTER TABLE "Achievement" ADD CONSTRAINT "Achievement_place_chk" CHECK ("place" IS NULL OR "place" BETWEEN 1 AND 10000);

-- Bo'sh matnli izoh/xabar bo'lmasin
ALTER TABLE "Comment" ADD CONSTRAINT "Comment_content_chk" CHECK (length(btrim("content")) >= 1);
ALTER TABLE "Message" ADD CONSTRAINT "Message_content_chk" CHECK (length(btrim("content")) >= 1);
