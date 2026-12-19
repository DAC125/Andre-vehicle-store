-- CreateEnum
CREATE TYPE "BodyType" AS ENUM ('SEDAN', 'HATCHBACK', 'SUV', 'PICKUP', 'VAN');

-- CreateEnum
CREATE TYPE "Drivetrain" AS ENUM ('FOUR_BY_TWO', 'FOUR_BY_FOUR');

-- AlterTable
ALTER TABLE "Vehicle" ADD COLUMN     "bodyType" "BodyType" NOT NULL DEFAULT 'SEDAN',
ADD COLUMN     "drivetrain" "Drivetrain" NOT NULL DEFAULT 'FOUR_BY_TWO',
ADD COLUMN     "offerEndsAt" TIMESTAMP(3),
ADD COLUMN     "offerPrice" DECIMAL(12,2);
