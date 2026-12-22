-- CreateEnum
CREATE TYPE "GiftCardStatus" AS ENUM ('PENDING_PAYMENT', 'PAID', 'REDEEMED', 'REFUNDED', 'PAYMENT_FAILED');

-- CreateTable
CREATE TABLE "GiftCard" (
    "id" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "status" "GiftCardStatus" NOT NULL DEFAULT 'PENDING_PAYMENT',
    "experienceType" "ExperienceType" NOT NULL,
    "priceOre" INTEGER NOT NULL,
    "buyerName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "recipientName" TEXT NOT NULL,
    "greeting" TEXT,
    "internalNote" TEXT,
    "tokenVersion" INTEGER NOT NULL DEFAULT 1,
    "termsAcceptedAt" TIMESTAMP(3) NOT NULL,
    "vippsRedirectUrl" TEXT,
    "paymentState" TEXT,
    "authorizedOre" INTEGER NOT NULL DEFAULT 0,
    "capturedOre" INTEGER NOT NULL DEFAULT 0,
    "refundedOre" INTEGER NOT NULL DEFAULT 0,
    "cancelledOre" INTEGER NOT NULL DEFAULT 0,
    "paymentError" TEXT,
    "paidAt" TIMESTAMP(3),
    "redeemedAt" TIMESTAMP(3),
    "redeemedNote" TEXT,
    "refundedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GiftCard_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "GiftCard_reference_key" ON "GiftCard"("reference");

-- CreateIndex
CREATE UNIQUE INDEX "GiftCard_code_key" ON "GiftCard"("code");

-- CreateIndex
CREATE INDEX "GiftCard_status_createdAt_idx" ON "GiftCard"("status", "createdAt");

-- CreateIndex
CREATE INDEX "GiftCard_email_idx" ON "GiftCard"("email");

