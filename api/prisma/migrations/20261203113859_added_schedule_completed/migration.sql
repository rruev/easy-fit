-- AlterTable
ALTER TABLE "schedule_workouts" ADD COLUMN     "completed" BOOLEAN NOT NULL DEFAULT false,
ALTER COLUMN "day" DROP NOT NULL;
