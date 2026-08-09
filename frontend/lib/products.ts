import { supabase } from "./supabase";
import { toast } from "sonner";
export type Product = {
  id: number;
  name: string;
  image: string;
  price: number;
  description: string;
  category: string;
  stock: number;
  status: string;
  sizes: string[];
  colors: string[];
};

function parseArray(value: any): string[] {
  if (Array.isArray(value)) return value;

  if (typeof value === "string") {
    return value
      .replace(/[{}"]/g, "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
}

function mapProduct(product: any): Product {
  return {
    id: product.id,
    name: product.name,
    image: product.image,
    price: Number(product.price),
    description: product.description,
    category: product.category,
    stock: Number(product.stock),
    status: product.status,
    sizes: parseArray(product.sizes),
    colors: parseArray(product.colors),
  };
}

export async function getProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("id", { ascending: true });

  if (error) {
    console.error("Supabase Get Products Error:", error);
    return [];
  }

  return (data ?? []).map(mapProduct);
}

export async function getProductById(
  id: number
): Promise<Product | null> {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !data) {
    console.error("Supabase Get Product Error:", error);
    return null;
  }

  return mapProduct(data);
}

export async function addProduct(
  product: Omit<Product, "id">
): Promise<Product> {
  console.log("Sending Product:", product);

  const { data, error } = await supabase
    .from("products")
    .insert([product])
    .select()
    .single();

  if (error) {
  console.log("========== SUPABASE ERROR ==========");
  console.log(error);
  console.log(JSON.stringify(error, null, 2));

  toast.error(JSON.stringify(error, null, 2));

  throw error;
}

  console.log("Inserted Product:", data);

  return mapProduct(data);
}
export async function deleteProduct(id: number) {
  const { error } = await supabase
    .from("products")
    .delete()
    .eq("id", id);

  if (error) throw error;
}
export async function updateProduct(
  id: number,
  product: Omit<Product, "id">
) {
  const { data, error } = await supabase
    .from("products")
    .update(product)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error(error);
    throw error;
  }

  return data;
}