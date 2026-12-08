-- CreateEnum
CREATE TYPE "ChatRequestStatus" AS ENUM ('PROCESSING', 'COMPLETED', 'FAILED');

-- CreateTable
CREATE TABLE "ChatRequest" (
    "id" SERIAL NOT NULL,
    "idempotencyKey" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "response" TEXT,
    "status" "ChatRequestStatus" NOT NULL DEFAULT 'PROCESSING',
    "conversationId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ChatRequest_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ChatRequest_idempotencyKey_key" ON "ChatRequest"("idempotencyKey");

-- CreateIndex
CREATE INDEX "ChatRequest_status_createdAt_idx" ON "ChatRequest"("status", "createdAt");

-- AddForeignKey
ALTER TABLE "ChatRequest" ADD CONSTRAINT "ChatRequest_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "Conversation"("id") ON DELETE SET NULL ON UPDATE CASCADE;
