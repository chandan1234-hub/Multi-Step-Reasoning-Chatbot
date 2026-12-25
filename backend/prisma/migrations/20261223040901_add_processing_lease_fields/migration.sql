-- AlterTable
ALTER TABLE "ChatRequest" ADD COLUMN     "leaseExpiresAt" TIMESTAMP(3),
ADD COLUMN     "processingToken" TEXT,
ADD COLUMN     "processingVersion" INTEGER NOT NULL DEFAULT 0;

-- CreateIndex
CREATE INDEX "ChatRequest_status_leaseExpiresAt_idx" ON "ChatRequest"("status", "leaseExpiresAt");
