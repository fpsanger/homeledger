-- Closing and due days become informational only: the bill of every card purchase and refund is
-- now always picked by the user, so the closure rules are dropped.

-- Keep the closing days already registered (variable-closure cards had none).
ALTER TABLE "CreditCard" RENAME COLUMN "fixedClosureDay" TO "closureDay";

-- AlterTable
ALTER TABLE "CreditCard" ALTER COLUMN "dueDayOfMonth" DROP NOT NULL;
ALTER TABLE "CreditCard" DROP COLUMN "closureType",
DROP COLUMN "fixedClosurePreviousMonth",
DROP COLUMN "closureNextMonth";

-- DropEnum
DROP TYPE "ClosureType";
