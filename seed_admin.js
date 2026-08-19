/* eslint-disable @typescript-eslint/no-require-imports */
const { PrismaClient } = require('@prisma/client');
const crypto = require('crypto');

const prisma = new PrismaClient();

async function main() {
  const email = "admin@rozanaglobal.com";
  const password = "Admin@12345";
  const name = "Rozana Admin";
  
  // Hash password using sha256 (as expected by the auth route)
  const hash = crypto.createHash("sha256").update(password).digest("hex");
  
  console.log(`Checking if admin exists...`);
  const existingUser = await prisma.user.findUnique({
    where: { email }
  });

  if (existingUser) {
    console.log("Admin user already exists. Updating password to default just in case...");
    await prisma.user.update({
      where: { email },
      data: { password: hash }
    });
    console.log("Admin updated!");
  } else {
    console.log("Creating new admin user...");
    await prisma.user.create({
      data: {
        email,
        name,
        password: hash,
        role: "ADMIN"
      }
    });
    console.log("Admin created successfully!");
  }

  console.log(`
  ------------------------------------
  Admin Panel Access:
  Email: ${email}
  Password: ${password}
  ------------------------------------
  `);
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
