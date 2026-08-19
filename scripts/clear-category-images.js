/* eslint-disable @typescript-eslint/no-require-imports */
const { PrismaClient } = require("@prisma/client");
require("dotenv").config({ path: ".env" });

const prisma = new PrismaClient();

async function clearCategoryImages() {
  const result = await prisma.category.updateMany({
    data: { imageUrl: null },
  });
  console.log(`Cleared imageUrl for ${result.count} categories.`);
  await prisma.$disconnect();
}

clearCategoryImages().catch((e) => {
  console.error(e);
  process.exit(1);
});
