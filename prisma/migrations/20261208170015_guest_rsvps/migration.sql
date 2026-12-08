-- DropForeignKey
ALTER TABLE "Rsvp" DROP CONSTRAINT "Rsvp_memberId_fkey";

-- AlterTable
ALTER TABLE "Rsvp" ADD COLUMN     "enteredById" TEXT,
ADD COLUMN     "guestName" TEXT,
ALTER COLUMN "memberId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "Rsvp" ADD CONSTRAINT "Rsvp_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "Member"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Rsvp" ADD CONSTRAINT "Rsvp_enteredById_fkey" FOREIGN KEY ("enteredById") REFERENCES "Member"("id") ON DELETE SET NULL ON UPDATE CASCADE;
