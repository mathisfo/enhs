-- Several duty pilots (ASL) per slot instead of a single e-mail on the slot.

-- CreateTable
CREATE TABLE "BookingSlotPilot" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "myweblogUserId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "slotId" TEXT NOT NULL,

    CONSTRAINT "BookingSlotPilot_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "BookingSlotPilot_email_idx" ON "BookingSlotPilot"("email");

-- CreateIndex
CREATE UNIQUE INDEX "BookingSlotPilot_slotId_email_key" ON "BookingSlotPilot"("slotId", "email");

-- AddForeignKey
ALTER TABLE "BookingSlotPilot" ADD CONSTRAINT "BookingSlotPilot_slotId_fkey" FOREIGN KEY ("slotId") REFERENCES "BookingSlot"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Keep the existing duty pilot of every slot.
INSERT INTO "BookingSlotPilot" ("id", "email", "name", "slotId")
SELECT 'mig' || md5("id" || "dutyPilotEmail"), lower("dutyPilotEmail"), "dutyPilotName", "id"
FROM "BookingSlot";

-- AlterTable
ALTER TABLE "BookingSlot" DROP COLUMN "dutyPilotEmail",
DROP COLUMN "dutyPilotName";
