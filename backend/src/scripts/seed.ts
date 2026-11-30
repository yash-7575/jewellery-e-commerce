import type { ExecArgs } from "@medusajs/framework/types";
import { ContainerRegistrationKeys, Modules, ProductStatus } from "@medusajs/framework/utils";
import {
  createApiKeysWorkflow,
  createProductCategoriesWorkflow,
  createProductsWorkflow,
  createRegionsWorkflow,
  createSalesChannelsWorkflow,
  createShippingOptionsWorkflow,
  createShippingProfilesWorkflow,
  createStockLocationsWorkflow,
  linkSalesChannelsToApiKeyWorkflow,
  linkSalesChannelsToStockLocationWorkflow,
  updateProductsWorkflow,
  updateProductVariantsWorkflow,
  updateStoresWorkflow,
} from "@medusajs/medusa/core-flows";

const CATEGORIES = [
  { name: "Rings", handle: "rings", is_active: true, rank: 1 },
  { name: "Necklaces", handle: "necklaces", is_active: true, rank: 2 },
  { name: "Earrings", handle: "earrings", is_active: true, rank: 3 },
  { name: "Bangles", handle: "bangles", is_active: true, rank: 4 },
  { name: "Bridal", handle: "bridal", is_active: true, rank: 5 },
];

interface SeedProduct {
  title: string;
  handle: string;
  subtitle: string;
  description: string;
  categoryHandle: string;
  priceInr: number;
  images: string[];
  metadata: {
    metal: string;
    gemstone: string;
    weight_g: number;
    size: string;
    sizes: string[];
    compare_at_inr?: number;
    is_featured: boolean;
    popularity: number;
  };
}

const SAMPLE_PRODUCTS: SeedProduct[] = [
  {
    title: "Genda Jhumka",
    handle: "genda-jhumka",
    subtitle: "One Gram Gold · Kundan & Polki",
    description:
      "Hand-finished in Pune by SanShubh Alankar artisans, the Genda Jhumka pairs micro-plated One Gram Gold domes with radiant Kundan Polki accents for effortless festive wear.",
    categoryHandle: "earrings",
    priceInr: 499,
    images: [
      "/images/03-jhumka-on-marigold.jpg",
      "/images/catalog/earrings-gold-drop.jpg",
      "/images/07-model-marigold-jhumka.jpg",
      "/images/instagram-grid/6-jasmine-gold-earring-ladybug.jpg",
    ],
    metadata: {
      metal: "1g-gold",
      gemstone: "polki",
      weight_g: 18.4,
      size: "Standard drop (4.2 cm)",
      sizes: ["Standard drop (4.2 cm)", "Petite drop (3.2 cm)"],
      compare_at_inr: 649,
      is_featured: true,
      popularity: 95,
    },
  },
  {
    title: "Mogra Bangle",
    handle: "mogra-bangle",
    subtitle: "One Gram Gold · Kundan & Polki",
    description:
      "A festive kada inspired by twilight jasmine buds, crafted in lustrous One Gram Gold plating with delicate Kundan Polki stone detailing.",
    categoryHandle: "bangles",
    priceInr: 549,
    images: [
      "/images/05-bangle-on-jasmine.jpg",
      "/images/02-hero-bangle-sand-dune.jpg",
    ],
    metadata: {
      metal: "1g-gold",
      gemstone: "polki",
      weight_g: 24.0,
      size: "2.4",
      sizes: ["2.2", "2.4", "2.6", "2.8"],
      compare_at_inr: 699,
      is_featured: true,
      popularity: 92,
    },
  },
  {
    title: "Polki Reverie Necklace",
    handle: "polki-reverie-necklace",
    subtitle: "Antique Gold · Emerald / Kempu & AD",
    description:
      "A fluid festive collar uniting deep emerald-green Kempu stones and sparkling zirconia accents along articulated Antique Gold plated links.",
    categoryHandle: "necklaces",
    priceInr: 1299,
    images: [
      "/images/09-model-emerald-necklace-jasmine.jpg",
      "/images/instagram-grid/2-jasmine-gold-oval-pendant.jpg",
    ],
    metadata: {
      metal: "antique-gold",
      gemstone: "emerald",
      weight_g: 42.5,
      size: "16 inch",
      sizes: ["16 inch", "18 inch", "20 inch"],
      compare_at_inr: 1599,
      is_featured: true,
      popularity: 98,
    },
  },
  {
    title: "Surya Solitaire Ring",
    handle: "surya-solitaire-ring",
    subtitle: "Rose Gold Plated · AD Solitaire",
    description:
      "A warm Rose Gold Plated cathedral band cradling a high-clarity American Diamond solitaire, designed for everyday poise and gifting.",
    categoryHandle: "rings",
    priceInr: 449,
    images: [
      "/images/01-hero-ring-red-silk-swirl.jpg",
      "/images/catalog/ring-solitaire.jpg",
      "/images/08-hand-with-ring.jpg",
      "/images/instagram-grid/3-model-lily-face-ring.jpg",
    ],
    metadata: {
      metal: "rose-gold",
      gemstone: "diamond",
      weight_g: 6.8,
      size: "12",
      sizes: ["10", "12", "14", "16"],
      compare_at_inr: 599,
      is_featured: true,
      popularity: 90,
    },
  },
  {
    title: "Kamal Ruby Haar",
    handle: "kamal-ruby-haar",
    subtitle: "Antique Gold · Ruby & Kundan Bridal",
    description:
      "A ceremonial Maharashtrian-inspired bridal haar uniting rich ruby-toned Kemp stones and Kundan petals along an Antique Gold plated drape.",
    categoryHandle: "bridal",
    priceInr: 1899,
    images: [
      "/images/04-ruby-necklace-on-lotus.jpg",
      "/images/09-model-emerald-necklace-jasmine.jpg",
    ],
    metadata: {
      metal: "antique-gold",
      gemstone: "ruby",
      weight_g: 58.2,
      size: "18 inch",
      sizes: ["16 inch", "18 inch", "20 inch"],
      compare_at_inr: 2299,
      is_featured: true,
      popularity: 97,
    },
  },
  {
    title: "Neelam Hibiscus Ring",
    handle: "neelam-hibiscus-ring",
    subtitle: "One Gram Gold · Emerald / Kempu",
    description:
      "A cushion-cut emerald-green stone framed in finely engraved One Gram Gold plating, sculpted for daily elegance and evening occasions.",
    categoryHandle: "rings",
    priceInr: 499,
    images: [
      "/images/06-emerald-ring-on-hibiscus.jpg",
      "/images/08-hand-with-ring.jpg",
    ],
    metadata: {
      metal: "1g-gold",
      gemstone: "emerald",
      weight_g: 8.4,
      size: "12",
      sizes: ["10", "12", "14", "16"],
      is_featured: false,
      popularity: 88,
    },
  },
  {
    title: "Thar Gold Kada",
    handle: "thar-gold-kada",
    subtitle: "Antique Gold · Matte Heritage Kada",
    description:
      "Finished in rich matte Antique Gold plating with subtle hammered facets, designed to stack with festive bangles or stand alone effortlessly.",
    categoryHandle: "bangles",
    priceInr: 599,
    images: [
      "/images/02-hero-bangle-sand-dune.jpg",
      "/images/catalog/bangle-gold-kada.jpg",
      "/images/05-bangle-on-jasmine.jpg",
    ],
    metadata: {
      metal: "antique-gold",
      gemstone: "none",
      weight_g: 31.6,
      size: "2.4",
      sizes: ["2.2", "2.4", "2.6", "2.8"],
      is_featured: false,
      popularity: 85,
    },
  },
  {
    title: "Sutra Handwoven Chain",
    handle: "sutra-handwoven-chain",
    subtitle: "One Gram Gold · Daily Wear Chain",
    description:
      "Finely linked One Gram Gold micro-plated chain crafted for a smooth, real-gold drape along the collarbone — tarnish-resistant and featherlight for daily wear.",
    categoryHandle: "necklaces",
    priceInr: 399,
    images: [
      "/images/00-hero-chain.jpg",
      "/images/catalog/necklace-gold-pendant.jpg",
      "/images/instagram-grid/2-jasmine-gold-oval-pendant.jpg",
    ],
    metadata: {
      metal: "1g-gold",
      gemstone: "none",
      weight_g: 22.8,
      size: "18 inch",
      sizes: ["16 inch", "18 inch", "20 inch"],
      is_featured: false,
      popularity: 84,
    },
  },
  {
    title: "Champa Lily Drops",
    handle: "champa-lily-drops",
    subtitle: "American Diamond · Zirconia Drops",
    description:
      "Cascading botanical drops set with precision-cut American Diamonds in a rhodium-finished setting that catches light with every turn.",
    categoryHandle: "earrings",
    priceInr: 449,
    images: [
      "/images/instagram-grid/1-shoulder-lily-drop-earring.jpg",
      "/images/instagram-grid/5-side-profile-cascade-earring.jpg",
      "/images/instagram-grid/6-jasmine-gold-earring-ladybug.jpg",
    ],
    metadata: {
      metal: "american-diamond",
      gemstone: "diamond",
      weight_g: 14.2,
      size: "Standard drop (5.0 cm)",
      sizes: ["Standard drop (5.0 cm)", "Petite drop (3.8 cm)"],
      is_featured: false,
      popularity: 89,
    },
  },
  {
    title: "Ananta Eternity Band",
    handle: "ananta-eternity-band",
    subtitle: "American Diamond · Pavé Zirconia",
    description:
      "An unbroken circle of hand-set AAA American Diamonds micro-pavé set for bridal sangeets, anniversaries, and everyday sparkle.",
    categoryHandle: "bridal",
    priceInr: 499,
    images: [
      "/images/instagram-grid/4-face-eternity-band.jpg",
      "/images/instagram-grid/3-model-lily-face-ring.jpg",
    ],
    metadata: {
      metal: "american-diamond",
      gemstone: "diamond",
      weight_g: 7.6,
      size: "12",
      sizes: ["10", "12", "14", "16"],
      is_featured: true,
      popularity: 93,
    },
  },
  {
    title: "Rajwada Kundan Choker",
    handle: "rajwada-kundan-choker",
    subtitle: "Antique Gold · Bridal Kundan & Polki",
    description:
      "A grand SanShubh Alankar bridal choker uniting royal Kundan Polki plaques with emerald-toned beads along a cushioned Antique Gold plated collar.",
    categoryHandle: "bridal",
    priceInr: 2499,
    images: [
      "/images/catalog/necklace-bridal-choker.jpg",
      "/images/09-model-emerald-necklace-jasmine.jpg",
      "/images/04-ruby-necklace-on-lotus.jpg",
    ],
    metadata: {
      metal: "antique-gold",
      gemstone: "polki",
      weight_g: 68.5,
      size: "16 inch",
      sizes: ["15 inch", "16 inch", "18 inch"],
      compare_at_inr: 2999,
      is_featured: true,
      popularity: 99,
    },
  },
  {
    title: "Nizam Pearl Drops",
    handle: "nizam-pearl-drops",
    subtitle: "One Gram Gold · Pearl / Moti Cluster",
    description:
      "Delicate hand-strung Moti pearl clusters suspended beneath traditional One Gram Gold bells, inspired by classic Deccani festive jewellery.",
    categoryHandle: "earrings",
    priceInr: 429,
    images: [
      "/images/catalog/earrings-pearl-gold.jpg",
      "/images/instagram-grid/1-shoulder-lily-drop-earring.jpg",
      "/images/instagram-grid/5-side-profile-cascade-earring.jpg",
    ],
    metadata: {
      metal: "1g-gold",
      gemstone: "pearl",
      weight_g: 12.6,
      size: "Standard drop (4.5 cm)",
      sizes: ["Standard drop (4.5 cm)", "Petite drop (3.4 cm)"],
      is_featured: false,
      popularity: 87,
    },
  },
  {
    title: "Zaveri Diamond Bracelet",
    handle: "zaveri-diamond-bracelet",
    subtitle: "American Diamond · Brilliant AD Tennis",
    description:
      "An articulated line of matched AAA American Diamonds set low in a skin-friendly silver-tone finish for an effortless ribbon of light at the wrist.",
    categoryHandle: "bangles",
    priceInr: 799,
    images: [
      "/images/catalog/bangle-diamond-cuff.jpg",
      "/images/05-bangle-on-jasmine.jpg",
    ],
    metadata: {
      metal: "american-diamond",
      gemstone: "diamond",
      weight_g: 16.4,
      size: "2.4",
      sizes: ["2.2", "2.4", "2.6", "2.8"],
      compare_at_inr: 999,
      is_featured: true,
      popularity: 94,
    },
  },
  {
    title: "Vana Emerald Cluster Ring",
    handle: "vana-emerald-cluster-ring",
    subtitle: "American Diamond · Emerald & AD Halo",
    description:
      "A vivid emerald-cut green centrepiece encircled by a starburst halo of sparkling American Diamonds on a polished adjustable shank.",
    categoryHandle: "rings",
    priceInr: 549,
    images: [
      "/images/catalog/ring-emerald.jpg",
      "/images/06-emerald-ring-on-hibiscus.jpg",
      "/images/08-hand-with-ring.jpg",
    ],
    metadata: {
      metal: "american-diamond",
      gemstone: "emerald",
      weight_g: 9.2,
      size: "12",
      sizes: ["10", "12", "14", "16"],
      is_featured: true,
      popularity: 91,
    },
  },
];

export default async function seedSanshubhData({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const storeModuleService = container.resolve(Modules.STORE);
  const salesChannelModuleService = container.resolve(Modules.SALES_CHANNEL);
  const regionModuleService = container.resolve(Modules.REGION);
  const stockLocationModuleService = container.resolve(Modules.STOCK_LOCATION);
  const fulfillmentModuleService = container.resolve(Modules.FULFILLMENT);
  const apiKeyModuleService = container.resolve(Modules.API_KEY);
  const productModuleService = container.resolve(Modules.PRODUCT);
  const link = container.resolve(ContainerRegistrationKeys.LINK);

  logger.info("Seeding SanShubh Alankar store data...");

  const [store] = await storeModuleService.listStores();
  const existingSalesChannels = await salesChannelModuleService.listSalesChannels({});
  let defaultSalesChannel =
    existingSalesChannels.find((sc) => sc.name === "SanShubh Alankar Storefront") ??
    existingSalesChannels.find((sc) => sc.name === "AARANYA Storefront") ??
    existingSalesChannels[0];

  if (!defaultSalesChannel) {
    const { result } = await createSalesChannelsWorkflow(container).run({
      input: {
        salesChannelsData: [{ name: "SanShubh Alankar Storefront" }],
      },
    });
    defaultSalesChannel = result[0];
  } else if (defaultSalesChannel.name !== "SanShubh Alankar Storefront") {
    defaultSalesChannel = await salesChannelModuleService.updateSalesChannels(
      defaultSalesChannel.id,
      { name: "SanShubh Alankar Storefront" },
    );
  }

  await updateStoresWorkflow(container).run({
    input: {
      selector: { id: store.id },
      update: {
        name: "SanShubh Alankar",
        supported_currencies: [{ currency_code: "inr", is_default: true }],
        default_sales_channel_id: defaultSalesChannel.id,
      },
    },
  });

  // India Region (INR + Razorpay)
  const existingRegions = await regionModuleService.listRegions({ name: "India" });
  if (existingRegions.length === 0) {
    await createRegionsWorkflow(container).run({
      input: {
        regions: [
          {
            name: "India",
            currency_code: "inr",
            countries: ["in"],
            payment_providers: ["pp_razorpay_razorpay", "pp_system_default"],
          },
        ],
      },
    });
  }

  // Stock Location (Pune Atelier)
  const existingLocations = await stockLocationModuleService.listStockLocations({});
  let puneLocation =
    existingLocations.find((loc) => loc.name === "Pune Atelier") ??
    existingLocations.find((loc) => loc.name === "Jaipur Atelier") ??
    existingLocations[0];

  if (!puneLocation) {
    const { result: stockLocations } = await createStockLocationsWorkflow(container).run({
      input: {
        locations: [
          {
            name: "Pune Atelier",
            address: {
              city: "Pune",
              province: "Maharashtra",
              country_code: "IN",
              address_1: "Laxmi Road, Sadashiv Peth",
            },
          },
        ],
      },
    });
    puneLocation = stockLocations[0];
  } else if (puneLocation.name !== "Pune Atelier") {
    puneLocation = await stockLocationModuleService.updateStockLocations(puneLocation.id, {
      name: "Pune Atelier",
      address: {
        city: "Pune",
        province: "Maharashtra",
        country_code: "IN",
        address_1: "Laxmi Road, Sadashiv Peth",
      },
    });
  }

  await linkSalesChannelsToStockLocationWorkflow(container).run({
    input: {
      id: puneLocation.id,
      add: [defaultSalesChannel.id],
    },
  });

  // Enable manual fulfillment provider on Pune Atelier stock location
  try {
    await link.create({
      [Modules.STOCK_LOCATION]: { stock_location_id: puneLocation.id },
      [Modules.FULFILLMENT]: { fulfillment_provider_id: "manual_manual" },
    });
  } catch {
    // Link may already exist on re-run
  }

  // Shipping Profile & Complimentary Insured Delivery
  const existingProfiles = await fulfillmentModuleService.listShippingProfiles({
    type: "default",
  });
  let shippingProfile = existingProfiles[0];
  if (!shippingProfile) {
    const { result } = await createShippingProfilesWorkflow(container).run({
      input: {
        data: [{ name: "SanShubh Alankar Insured Shipping", type: "default" }],
      },
    });
    shippingProfile = result[0];
  }

  let [fulfillmentSet] = await fulfillmentModuleService.listFulfillmentSets(
    { name: "India Insured Delivery" },
    { relations: ["service_zones"] },
  );
  if (!fulfillmentSet) {
    fulfillmentSet = await fulfillmentModuleService.createFulfillmentSets({
      name: "India Insured Delivery",
      type: "shipping",
      service_zones: [
        {
          name: "India",
          geo_zones: [{ country_code: "in", type: "country" }],
        },
      ],
    });
  }

  try {
    await link.create({
      [Modules.STOCK_LOCATION]: { stock_location_id: puneLocation.id },
      [Modules.FULFILLMENT]: { fulfillment_set_id: fulfillmentSet.id },
    });
  } catch {
    // Link may already exist on re-run
  }

  const existingShippingOptions = await fulfillmentModuleService.listShippingOptions({
    name: "Complimentary Insured Courier",
  });
  if (existingShippingOptions.length === 0) {
    await createShippingOptionsWorkflow(container).run({
      input: [
        {
          name: "Complimentary Insured Courier",
          price_type: "flat",
          provider_id: "manual_manual",
          service_zone_id: fulfillmentSet.service_zones[0].id,
          shipping_profile_id: shippingProfile.id,
          type: {
            label: "Insured",
            description: "Complimentary insured doorstep delivery across India from Pune.",
            code: "insured-standard",
          },
          prices: [{ currency_code: "inr", amount: 0 }],
          rules: [
            { attribute: "enabled_in_store", value: "true", operator: "eq" },
            { attribute: "is_return", value: "false", operator: "eq" },
          ],
        },
      ],
    });
  }

  // Publishable API Key (reuse existing key so storefront/.env.local token stays valid)
  const existingPublishableKeys = await apiKeyModuleService.listApiKeys({
    type: "publishable",
  });
  let publishableKey =
    existingPublishableKeys.find((k) => k.title === "SanShubh Alankar Storefront Key") ??
    existingPublishableKeys.find((k) => k.title === "AARANYA Storefront Key") ??
    existingPublishableKeys[0];

  if (!publishableKey) {
    const { result: apiKeys } = await createApiKeysWorkflow(container).run({
      input: {
        api_keys: [
          {
            title: "SanShubh Alankar Storefront Key",
            type: "publishable",
            created_by: "",
          },
        ],
      },
    });
    publishableKey = apiKeys[0];
  } else if (publishableKey.title !== "SanShubh Alankar Storefront Key") {
    publishableKey = await apiKeyModuleService.updateApiKeys(publishableKey.id, {
      title: "SanShubh Alankar Storefront Key",
    });
  }

  await linkSalesChannelsToApiKeyWorkflow(container).run({
    input: {
      id: publishableKey.id,
      add: [defaultSalesChannel.id],
    },
  });

  // Categories
  const existingCategories = await productModuleService.listProductCategories(
    {},
    { take: 100, select: ["id", "handle", "name"] },
  );
  const existingCatHandles = new Set(existingCategories.map((c) => c.handle));
  const missingCategories = CATEGORIES.filter((c) => !existingCatHandles.has(c.handle));
  if (missingCategories.length > 0) {
    await createProductCategoriesWorkflow(container).run({
      input: { product_categories: missingCategories },
    });
  }
  const allCategories = await productModuleService.listProductCategories(
    {},
    { take: 100, select: ["id", "handle", "name"] },
  );
  const categoryByHandle = new Map(allCategories.map((c) => [c.handle, c.id]));

  // Sample Products (load variants so we can update INR prices on existing products)
  const existingProducts = await productModuleService.listProducts(
    {},
    { take: 100, select: ["id", "handle", "title"], relations: ["variants"] },
  );
  const existingByHandle = new Map(existingProducts.map((p) => [p.handle, p]));

  const productsToUpdate = SAMPLE_PRODUCTS.filter((p) => existingByHandle.has(p.handle));
  const missingProducts = SAMPLE_PRODUCTS.filter((p) => !existingByHandle.has(p.handle));

  if (productsToUpdate.length > 0) {
    await updateProductsWorkflow(container).run({
      input: {
        products: productsToUpdate.map((p) => {
          const existing = existingByHandle.get(p.handle)!;
          return {
            id: existing.id,
            title: p.title,
            subtitle: p.subtitle,
            description: p.description,
            status: ProductStatus.PUBLISHED,
            thumbnail: p.images[0],
            images: p.images.map((url) => ({ url })),
            shipping_profile_id: shippingProfile.id,
            category_ids: categoryByHandle.get(p.categoryHandle)
              ? [categoryByHandle.get(p.categoryHandle)!]
              : [],
            sales_channels: [{ id: defaultSalesChannel.id }],
            metadata: p.metadata,
          };
        }),
      },
    });

    const variantPriceUpdates = productsToUpdate.flatMap((p) => {
      const existing = existingByHandle.get(p.handle)!;
      return (existing.variants ?? []).map((variant) => ({
        id: variant.id,
        prices: [{ amount: p.priceInr, currency_code: "inr" }],
      }));
    });

    if (variantPriceUpdates.length > 0) {
      await updateProductVariantsWorkflow(container).run({
        input: {
          product_variants: variantPriceUpdates,
        },
      });
    }

    logger.info(
      `Updated ${productsToUpdate.length} existing SanShubh Alankar products and ${variantPriceUpdates.length} variant prices.`,
    );
  }

  if (missingProducts.length > 0) {
    await createProductsWorkflow(container).run({
      input: {
        products: missingProducts.map((p) => ({
          title: p.title,
          handle: p.handle,
          subtitle: p.subtitle,
          description: p.description,
          status: ProductStatus.PUBLISHED,
          thumbnail: p.images[0],
          images: p.images.map((url) => ({ url })),
          shipping_profile_id: shippingProfile.id,
          category_ids: categoryByHandle.get(p.categoryHandle)
            ? [categoryByHandle.get(p.categoryHandle)!]
            : [],
          sales_channels: [{ id: defaultSalesChannel.id }],
          metadata: p.metadata,
          options: [{ title: "Size", values: p.metadata.sizes }],
          variants: [
            {
              title: String(p.metadata.size ?? "Standard"),
              sku: p.handle.toUpperCase(),
              manage_inventory: false,
              options: { Size: String(p.metadata.size ?? "Standard") },
              prices: [{ amount: p.priceInr, currency_code: "inr" }],
            },
          ],
        })),
      },
    });
    logger.info(`Created ${missingProducts.length} new SanShubh Alankar products.`);
  }

  const finalProducts = await productModuleService.listProducts(
    {},
    { take: 100, select: ["id", "handle", "title"] },
  );

  logger.info("==============================================================");
  logger.info(`SanShubh Alankar seed complete! Total products in catalog: ${finalProducts.length}`);
  logger.info(`Publishable API Key (copy to storefront/.env.local):`);
  logger.info(`NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=${publishableKey.token}`);
  logger.info("==============================================================");
}
