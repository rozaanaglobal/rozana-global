import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL || "postgresql://neondb_owner:npg_hzlb0mDYgf6r@ep-noisy-rain-ateo7982.c-9.us-east-1.aws.neon.tech/neondb?sslmode=require";
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const categoryOrder = [
  "honey",
  "dry-fruits",
  "dates",
  "spices",
  "chocolates",
  "imported-foods",
  "perfumes-saffron"
];

const structuredList = [
  // 🍯 Honey
  {
    categorySlug: "honey",
    products: [
      { name: "Natural Pure Honey", dbNames: ["Natural Pure Honey"] }
    ]
  },
  // 🌰 Dry Fruits
  {
    categorySlug: "dry-fruits",
    products: [
      { name: "Jeedipappu Gold (Cashew)", dbNames: ["Jeedipappu Gold"] },
      { name: "Badam SP (Almonds)", dbNames: ["Badam SP"] },
      { name: "Pista SP", dbNames: ["Pista SP"] },
      { name: "Pista Plain (Without Shell)", dbNames: ["Pista Plain W/O shell"] },
      { name: "Walnuts Gold", dbNames: ["Walnuts - Gold"] },
      { name: "Anjeer SP Gold", dbNames: ["Anjeer SP Gold"] },
      { name: "Sunflower Seeds", dbNames: ["Sunflower seeds"] },
      { name: "Pumpkin Seeds", dbNames: ["Pumpkin seeds"] },
      { name: "Kismis SP Green", dbNames: ["Kismis SP green"] },
      { name: "Apricot", dbNames: ["Apricot *"] },
      { name: "Dry Kiwi", dbNames: ["Dry KIWI"] },
      { name: "Phul Makhana", dbNames: ["Phul makhana"] }
    ]
  },
  // 🌴 Dates
  {
    categorySlug: "dates",
    products: [
      { name: "Dates Mabroom Saudi", dbNames: ["Dates Mabroom saudi"] },
      { name: "Dates Ajwa", dbNames: ["Dates Ajwa"] },
      { name: "Dates Safai / Kalmi", dbNames: ["Dates Safai"] }
    ]
  },
  // 🌿 spices
  {
    categorySlug: "spices",
    products: [
      { name: "Yalakulu / Elachi Best", dbNames: ["Yalakulu/ Elachi Best"] },
      { name: "Biriyani Leaves", dbNames: ["Biriyani Leaves"] },
      { name: "Jeera Best", dbNames: ["Jeera Best"] },
      { name: "Shajeera", dbNames: ["Shajeera"] },
      { name: "Miriyalu (Black Pepper)", dbNames: ["Miriyalu"] },
      { name: "Avalu (Mustard Seeds)", dbNames: ["Avalu"] },
      { name: "Lavangalu Regular (Cloves)", dbNames: ["Lavangalu Regular"] },
      { name: "Lavangalu SP (Premium Cloves)", dbNames: ["Lavangalu SP"] },
      { name: "Dalcina Checka (Cinnamon)", dbNames: ["Dalcina checka"] },
      { name: "Jaji Kaya (Nutmeg)", dbNames: ["Jaji Kaya"] },
      { name: "Anasa Puvvu (Star Anise)", dbNames: ["Anasa puvvu"] },
      { name: "Japatri (Mace)", dbNames: ["Japatri"] },
      { name: "Marati Mogga", dbNames: ["Marati mogga"] },
      { name: "Gasa Gasalu (Poppy Seeds)", dbNames: ["Gasa gasalu"] }
    ]
  },
  // 🍫 Chocolates
  {
    categorySlug: "chocolates",
    products: [
      { name: "Ferrero Rocher 24 PC", dbNames: ["Ferro Roucher 24 PC"] },
      { name: "KitKat 24 PC UK", dbNames: ["Kitkat 24 pc UK"] },
      { name: "KitKat 21 PC India", dbNames: ["Kitkat 21 pc India"] },
      { name: "Snickers Big 24 PC", dbNames: ["Snickers Big 24 Pc", "Snickers Big 24 Pc Indian"] },
      { name: "Cadbury Dairy Milk Chocolate 12 pcs (Malaysia)", dbNames: ["Cadbury Dairy Milk Chocolate 12 pcs Malasiya"] },
      { name: "Bounty 24 Pcs Big 57g", dbNames: ["Bounty 24 Pcs Big 57g"] },
      { name: "Lollipop 50 PC", dbNames: ["Lollipop 50 Pc"] }
    ]
  },
  // 📦 imported foods
  {
    categorySlug: "imported-foods",
    products: [
      { name: "Kunafa India", dbNames: ["Kunafa India"] },
      { name: "Pringles", dbNames: ["Pringles"] },
      { name: "Eclairs Rainbow", dbNames: ["Eclairs Rainbow"] },
      { name: "Lavista Turkey", dbNames: ["Lavista turky"] },
      { name: "Kaprika Today", dbNames: ["Kaprika today"] },
      { name: "Kaprika Sofit", dbNames: ["Kaprika sofit"] },
      { name: "Kaprika American Original", dbNames: ["Kaprika American Original"] },
      { name: "Kaprika American Luxor", dbNames: ["Kaprika American Luxor"] },
      { name: "Tang Packet Orange", dbNames: ["Tang packet Orange"] },
      { name: "Tang Packet Mango", dbNames: ["Tang packet Mango"] },
      { name: "Batook Bubble Gum", dbNames: ["Batook Bubble Gum"], isNew: true, teluguName: "బాటూక్ బబుల్ గమ్", packWeight: 0.1, weightUnit: "Grams/P", priceINR: 150, priceKWD: 0.5, imageUrl: "/images/products/placeholder.jpg", description: "Imported Batook bubble gum, rich in fruity flavor." },
      { name: "Cream Fudge Poland", dbNames: ["Cream Fudge Poland"], isNew: true, teluguName: "క్రీమ్ ఫడ్జ్ పోలాండ్", packWeight: 0.3, weightUnit: "Grams/P", priceINR: 350, priceKWD: 1.2, imageUrl: "/images/products/placeholder.jpg", description: "Smooth and creamy traditional Polish fudge." },
      { name: "Thai Lychee Strawberry", dbNames: ["Thai Lyche straw berry"] },
      { name: "Thai Lychee Blueberry", dbNames: ["Thai Lyche blue berry"] },
      { name: "Raffaello Coconut Indian", dbNames: ["Raffaello coconut Indian"] },
      { name: "Quality Street", dbNames: ["Quality street"] },
      { name: "Nutella", dbNames: ["Nutella"] },
      { name: "Oat25 Biscuits", dbNames: ["Oat25 Biscuits"] },
      { name: "Nescafe Coffee", dbNames: ["Nescafe coffee"] },
      { name: "Nido Milk Powder", dbNames: ["Nido Milk powder"] }
    ]
  },
  // 🧴 Perfume & Saffron
  {
    categorySlug: "perfumes-saffron",
    products: [
      { name: "Axe 3ml Set", dbNames: ["Axe 3ml set"] },
      { name: "Axe Oil 3ml Set of 12", dbNames: ["Axe oil 3 ml Set of 12"] },
      { name: "Saffron", dbNames: ["Safraon Gold"] }
    ]
  }
];

async function main() {
  console.log("Starting DB custom sortOrder alignment and category migration...");

  // 1. Fetch all categories and create a map
  const categories = await prisma.category.findMany();
  const categoryMap: Record<string, string> = {};
  categories.forEach(c => {
    categoryMap[c.slug] = c.id;
  });

  // Ensure "imported-foods" category exists
  if (!categoryMap["imported-foods"]) {
    console.log("Imported Foods category not found, creating it...");
    const newCat = await prisma.category.create({
      data: {
        name: "Imported Foods",
        slug: "imported-foods",
        imageUrl: "/images/categories/imported-foods.jpg"
      }
    });
    categoryMap["imported-foods"] = newCat.id;
  }

  let globalOrderIndex = 1;

  for (const group of structuredList) {
    const targetCategoryId = categoryMap[group.categorySlug];
    if (!targetCategoryId) {
      console.error(`Category slug ${group.categorySlug} not found in DB.`);
      continue;
    }

    console.log(`Processing category: ${group.categorySlug} (ID: ${targetCategoryId})...`);

    for (const item of group.products) {
      // Try to find if product already exists under any of its dbNames
      let dbProduct = null;
      for (const dbName of item.dbNames) {
        dbProduct = await prisma.product.findFirst({
          where: {
            name: {
              equals: dbName,
              mode: "insensitive"
            }
          }
        });
        if (dbProduct) break;
      }

      if (dbProduct) {
        // Update existing product: set sortOrder and target categoryId
        await prisma.product.update({
          where: { id: dbProduct.id },
          data: {
            sortOrder: globalOrderIndex,
            categoryId: targetCategoryId
          }
        });
        console.log(`Updated product: "${dbProduct.name}" -> Category: ${group.categorySlug}, SortOrder: ${globalOrderIndex}`);
        globalOrderIndex++;
      } else if (item.isNew) {
        // Create new product
        const newProduct = await prisma.product.create({
          data: {
            name: item.name,
            teluguName: item.teluguName || item.name,
            description: item.description || "",
            imageUrl: item.imageUrl || "/images/placeholder.jpg",
            packWeight: item.packWeight || 1.0,
            weightUnit: item.weightUnit || "KG",
            priceINR: item.priceINR || 100,
            priceKWD: item.priceKWD || 0.5,
            stock: 100,
            isFeatured: false,
            isActive: true,
            sortOrder: globalOrderIndex,
            categoryId: targetCategoryId,
            images: item.imageUrl ? [item.imageUrl] : ["/images/placeholder.jpg"]
          }
        });
        console.log(`Created new product: "${newProduct.name}" -> Category: ${group.categorySlug}, SortOrder: ${globalOrderIndex}`);
        globalOrderIndex++;
      } else {
        console.warn(`Product not found in DB: ${item.name} (${item.dbNames.join(", ")})`);
      }
    }
  }

  console.log("Database update completed!");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
