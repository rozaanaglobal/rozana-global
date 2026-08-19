import prisma from "../src/lib/prisma.js";

async function main() {
  const result = await prisma.category.updateMany({
    data: { imageUrl: null },
  });
  console.log(`Cleared imageUrl for ${result.count} categories.`);
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
