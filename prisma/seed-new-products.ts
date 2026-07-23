import prisma from "../src/lib/prisma";

const newProducts = [
  {
    name: "Flax Seeds",
    teluguName: "అవిసె గింజలు (Flax Seeds)",
    categorySlug: "dry-fruits",
    description: "Premium organic brown flax seeds. Powerhouse of Omega-3 fatty acids, dietary fiber, and high-quality protein. Perfect for smoothies, oatmeal, and baking.",
    imageUrl: "/images/products/flax-seeds.png",
    images: ["/images/products/flax-seeds.png"],
    isFeatured: true,
    variants: [
      { packWeight: 250, weightUnit: "Grams", priceINR: 50, priceKWD: 0.180, stock: 100 },
      { packWeight: 500, weightUnit: "Grams", priceINR: 95, priceKWD: 0.350, stock: 100 },
      { packWeight: 1.0, weightUnit: "KG", priceINR: 180, priceKWD: 0.650, stock: 100 }
    ]
  },
  {
    name: "Chia Seeds",
    teluguName: "చియా గింజలు (Chia Seeds)",
    categorySlug: "dry-fruits",
    description: "100% natural premium chia seeds. Loaded with antioxidants, calcium, and fiber. Superfood addition to puddings, detox waters, and breakfast bowls.",
    imageUrl: "/images/products/chia-seeds.png",
    images: ["/images/products/chia-seeds.png"],
    isFeatured: true,
    variants: [
      { packWeight: 250, weightUnit: "Grams", priceINR: 85, priceKWD: 0.310, stock: 100 },
      { packWeight: 500, weightUnit: "Grams", priceINR: 160, priceKWD: 0.580, stock: 100 },
      { packWeight: 1.0, weightUnit: "KG", priceINR: 300, priceKWD: 1.090, stock: 100 }
    ]
  },
  {
    name: "Watermelon Seeds",
    teluguName: "పుచ్చకాయ గింజలు (Watermelon Seeds)",
    categorySlug: "dry-fruits",
    description: "Premium quality peeled watermelon seed kernels. Rich in protein, magnesium, and healthy fats. A perfect crispy, nutrient-dense snack.",
    imageUrl: "/images/products/watermelon-seeds.png",
    images: ["/images/products/watermelon-seeds.png"],
    isFeatured: false,
    variants: [
      { packWeight: 250, weightUnit: "Grams", priceINR: 250, priceKWD: 0.910, stock: 100 },
      { packWeight: 500, weightUnit: "Grams", priceINR: 480, priceKWD: 1.740, stock: 100 },
      { packWeight: 1.0, weightUnit: "KG", priceINR: 900, priceKWD: 3.270, stock: 100 }
    ]
  },
  {
    name: "Til/Ellu (Nuvvulu) - White",
    teluguName: "తెల్ల నువ్వులు (Til - White)",
    categorySlug: "spices",
    description: "Premium grade clean white sesame seeds (Nuvvulu). Rich in calcium and iron, adding a nuttiness to your cooking, sweets, and traditional recipes.",
    imageUrl: "/images/products/til-white.png",
    images: ["/images/products/til-white.png"],
    isFeatured: false,
    variants: [
      { packWeight: 250, weightUnit: "Grams", priceINR: 70, priceKWD: 0.250, stock: 100 },
      { packWeight: 500, weightUnit: "Grams", priceINR: 135, priceKWD: 0.490, stock: 100 },
      { packWeight: 1.0, weightUnit: "KG", priceINR: 250, priceKWD: 0.910, stock: 100 }
    ]
  },
  {
    name: "Kalonji/Mangraila seeds",
    teluguName: "నల్ల జీలకర్ర / కలోంజి (Kalonji)",
    categorySlug: "spices",
    description: "High-quality black cumin / Kalonji seeds. Known for its medicinal properties and distinctive aromatic flavour in pickles, naans, and spice mixes.",
    imageUrl: "/images/products/kalonji-seeds.png",
    images: ["/images/products/kalonji-seeds.png"],
    isFeatured: false,
    variants: [
      { packWeight: 100, weightUnit: "Grams", priceINR: 50, priceKWD: 0.180, stock: 100 },
      { packWeight: 200, weightUnit: "Grams", priceINR: 95, priceKWD: 0.350, stock: 100 }
    ]
  },
  {
    name: "Gond Katira - For Cool",
    teluguName: "బాదం జిగురు / గోండ్ కతీరా (Gond Katira)",
    categorySlug: "spices",
    description: "Premium natural tragacanth gum crystals. A cooling herb perfect for summers when soaked in water and added to milkshakes, falooda, and refreshing drinks.",
    imageUrl: "/images/products/gond-katira.png",
    images: ["/images/products/gond-katira.png"],
    isFeatured: false,
    variants: [
      { packWeight: 100, weightUnit: "Grams", priceINR: 60, priceKWD: 0.220, stock: 100 },
      { packWeight: 200, weightUnit: "Grams", priceINR: 110, priceKWD: 0.400, stock: 100 }
    ]
  },
  {
    name: "Dry Dates/Kharjura -White",
    teluguName: "ఎండు ఖర్జూరం - తెల్ల (Dry Dates White)",
    categorySlug: "dates",
    description: "Premium naturally dried white dates (Sukha Khurjura). Rich in iron, natural energy, and dietary fiber. Great for daily energy and festive sweets.",
    imageUrl: "/images/products/dry-dates-white.png",
    images: ["/images/products/dry-dates-white.png"],
    isFeatured: true,
    variants: [
      { packWeight: 500, weightUnit: "Grams", priceINR: 200, priceKWD: 0.730, stock: 100 },
      { packWeight: 1.0, weightUnit: "KG", priceINR: 380, priceKWD: 1.380, stock: 100 }
    ]
  },
  {
    name: "Dry Dates/Kharjura -Black",
    teluguName: "ఎండు ఖర్జూరం - నల్ల (Dry Dates Black)",
    categorySlug: "dates",
    description: "Superior quality naturally dried black dates. Chewy, naturally sweet, and loaded with essential vitamins, minerals, and potassium.",
    imageUrl: "/images/products/dry-dates-black.png",
    images: ["/images/products/dry-dates-black.png"],
    isFeatured: true,
    variants: [
      { packWeight: 500, weightUnit: "Grams", priceINR: 180, priceKWD: 0.650, stock: 100 },
      { packWeight: 1.0, weightUnit: "KG", priceINR: 340, priceKWD: 1.230, stock: 100 }
    ]
  }
];

async function main() {
  console.log("Starting seeding of new products with variants...");

  for (const item of newProducts) {
    // 1. Resolve Category
    const category = await prisma.category.findUnique({
      where: { slug: item.categorySlug }
    });

    if (!category) {
      console.warn(`Category slug "${item.categorySlug}" not found! Skipping ${item.name}`);
      continue;
    }

    // Use first variant as base fields
    const defaultVariant = item.variants[0];

    // Check if product already exists
    const existing = await prisma.product.findFirst({
      where: { name: item.name }
    });

    if (existing) {
      console.log(`Product "${item.name}" already exists. Updating variants and base fields...`);
      await prisma.product.update({
        where: { id: existing.id },
        data: {
          teluguName: item.teluguName,
          description: item.description,
          imageUrl: item.imageUrl,
          images: item.images,
          sortOrder: 10,
          variants: item.variants,
          packWeight: defaultVariant.packWeight,
          weightUnit: defaultVariant.weightUnit,
          priceINR: defaultVariant.priceINR,
          priceKWD: defaultVariant.priceKWD,
          stock: defaultVariant.stock
        }
      });
    } else {
      console.log(`Creating new product "${item.name}"...`);
      await prisma.product.create({
        data: {
          name: item.name,
          teluguName: item.teluguName,
          description: item.description,
          imageUrl: item.imageUrl,
          images: item.images,
          sortOrder: 10,
          isFeatured: item.isFeatured,
          isActive: true,
          categoryId: category.id,
          variants: item.variants,
          packWeight: defaultVariant.packWeight,
          weightUnit: defaultVariant.weightUnit,
          priceINR: defaultVariant.priceINR,
          priceKWD: defaultVariant.priceKWD,
          stock: defaultVariant.stock
        }
      });
    }
  }

  console.log("Seeding new products completed successfully!");
}

main()
  .catch((e) => {
    console.error("Seeding error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
