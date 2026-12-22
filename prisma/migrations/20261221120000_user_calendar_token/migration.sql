-- AlterTable
ALTER TABLE "User" ADD COLUMN     "calendarToken" UUID NOT NULL DEFAULT gen_random_uuid();

-- CreateIndex
CREATE UNIQUE INDEX "User_calendarToken_key" ON "User"("calendarToken");

