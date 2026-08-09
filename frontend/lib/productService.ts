import { supabase } from "./supabase";

export type Product = {
  id: number;
  name: string;
  image: string;
  price: number;
  description: string;
  category: string;
  stock: number;
  sold: number;
  status: "In Stock" | "Low Stock" | "Out of Stock";
  sizes: string[];
  colors: string[];
};

/* =========================================
   PARSE POSTGRES ARRAY
========================================= */

function parsePgArray(value: unknown): string[] {
  if (!value) return [];

  if (Array.isArray(value)) {
    return value.map(String);
  }

  if (typeof value === "string") {
    return value
      .replace(/[{}"]/g, "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
}

/* =========================================
   STOCK STATUS
========================================= */

function getStockStatus(
  stock: number
): "In Stock" | "Low Stock" | "Out of Stock" {
  if (stock <= 0) {
    return "Out of Stock";
  }

  if (stock <= 5) {
    return "Low Stock";
  }

  return "In Stock";
}

/* =========================================
   MAP PRODUCT
========================================= */

function mapProduct(product: any): Product {
  const stock = Number(product.stock ?? 0);

  return {
    id: Number(product.id),
    name: product.name ?? "",
    image: product.image ?? "",
    price: Number(product.price ?? 0),

    description: product.description ?? "",
    category: product.category ?? "",

    stock,

    // Sales data is not stored directly on the
    // products table, so default to 0 here.
    sold: Number(product.sold ?? 0),

    status: getStockStatus(stock),

    sizes: parsePgArray(product.sizes),
    colors: parsePgArray(product.colors),
  };
}

/* =========================================
   GET ALL PRODUCTS
========================================= */

export async function getProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("id", {
      ascending: true,
    });

  if (error) {
    console.error("Get Products Error:", error);
    return [];
  }

  return (data ?? []).map(mapProduct);
}

/* =========================================
   GET PRODUCT BY ID
========================================= */

export async function getProductById(
  id: number
): Promise<Product | null> {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error(
      "Get Product By ID Error:",
      error
    );

    return null;
  }

  if (!data) {
    return null;
  }

  return mapProduct(data);
}

/* =========================================
   GET RELATED PRODUCTS
========================================= */

export async function getRelatedProducts(
  category: string,
  currentProductId: number
): Promise<Product[]> {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("category", category)
    .neq("id", currentProductId)
    .limit(4);

  if (error) {
    console.error(
      "Related Products Error:",
      error
    );

    return [];
  }

  return (data ?? []).map(mapProduct);
}

/* =========================================
   UPDATE PRODUCT STOCK
========================================= */

export async function updateProductStock(
  id: number,
  stock: number
): Promise<void> {
  const safeStock = Math.max(0, Number(stock));

  const { error } = await supabase
    .from("products")
    .update({
      stock: safeStock,
    })
    .eq("id", id);

  if (error) {
    console.error(
      "Update Product Stock Error:",
      error
    );

    throw error;
  }
}

/* =========================================
   GET LOW STOCK PRODUCTS
========================================= */

export async function getLowStockProducts(): Promise<
  Product[]
> {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .lte("stock", 5)
    .order("stock", {
      ascending: true,
    });

  if (error) {
    console.error(
      "Get Low Stock Products Error:",
      error
    );

    return [];
  }

  return (data ?? []).map(mapProduct);
}