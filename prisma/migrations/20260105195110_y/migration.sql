-- CreateEnum
CREATE TYPE "MealPreference" AS ENUM ('LUNCH_ONLY', 'DINNER_ONLY', 'BOTH');

-- AlterTable
ALTER TABLE "Customer" ADD COLUMN     "mealPreference" "MealPreference" NOT NULL DEFAULT 'BOTH';

-- CreateIndex
CREATE INDEX "Customer_mealPreference_idx" ON "Customer"("mealPreference");
