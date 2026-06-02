export type Product = {
  id: string;
  name: string;
  price: number;
  stock: number;
};

type ApiResult = {
  isSuccess: boolean;
  value: Product[];
  error: string | null;
};

export async function fetchProducts(): Promise<Product[]> {
  const response = await fetch('http://10.0.2.2:5000/api/products');
  if (!response.ok) {
    throw new Error(`HTTP error ${response.status}`);
  }
  const data: ApiResult = await response.json();
  if (!data.isSuccess) {
    throw new Error(data.error ?? 'Failed to fetch products');
  }
  if (!Array.isArray(data.value)) {
    throw new Error('Unexpected response shape');
  }
  return data.value;
}
