-- Innlogging til /admin skjer nå med MyWebLog (POST /login-checks). Brukerne
-- som ble opprettet med e-post og passord slettes, og passordkolonnen fjernes.

-- Nyheter beholdes: forfatternavnet kopieres inn på nyheten før brukeren slettes.
ALTER TABLE "News" ADD COLUMN "authorName" TEXT;
UPDATE "News" SET "authorName" = "User"."name"
FROM "User"
WHERE "News"."authorId" = "User"."id";

ALTER TABLE "News" DROP CONSTRAINT "News_authorId_fkey";
ALTER TABLE "News" ALTER COLUMN "authorId" DROP NOT NULL;
ALTER TABLE "News" ADD CONSTRAINT "News_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Post er eksempelmodellen fra create-t3-app og følger brukeren sin.
ALTER TABLE "Post" DROP CONSTRAINT "Post_createdById_fkey";
ALTER TABLE "Post" ADD CONSTRAINT "Post_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Slett alle brukere fra den manuelle innloggingen. Account og Session slettes
-- med dem (CASCADE), og BookingSlot.createdById settes til NULL.
DELETE FROM "User";

ALTER TABLE "User" DROP COLUMN "passwordHash";
ALTER TABLE "User" ADD COLUMN "myweblogUserId" TEXT;
ALTER TABLE "User" ADD COLUMN "memberNumber" TEXT;

CREATE UNIQUE INDEX "User_myweblogUserId_key" ON "User"("myweblogUserId");
