const BASE = 'http://10.0.2.2:5000';

export type CartItem = {
  id: string;
  cartId: string;
  productId: string;
  quantity: number;
};

type ApiResult<T> = {
  isSuccess: boolean;
  value: T;
  error: string | null;
};

export async function createCartApi(): Promise<string> {
  const response = await fetch(`${BASE}/api/cart`, { method: 'POST' });
  if (!response.ok) throw new Error(`HTTP error ${response.status}`);
  const data = await response.json() as { cartId: string };
  return data.cartId;
}

export async function fetchCartItems(): Promise<CartItem[]> {
  const response = await fetch(`${BASE}/api/cart/items`);
  if (!response.ok) throw new Error(`HTTP error ${response.status}`);
  const data: ApiResult<CartItem[]> = await response.json();
  if (!data.isSuccess) throw new Error(data.error ?? 'Failed to fetch cart');
  if (!Array.isArray(data.value)) throw new Error('Unexpected response shape');
  return data.value;
}

export async function addToCartApi(
  cartId: string,
  productId: string,
  quantity: number,
): Promise<void> {
  const response = await fetch(`${BASE}/api/cart/add`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cartId, productId, quantity }),
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({})) as { error?: string };
    throw new Error(data.error ?? `HTTP error ${response.status}`);
  }
}

export async function checkoutApi(cartId: string): Promise<void> {
  const response = await fetch(`${BASE}/api/cart/checkout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cartId }),
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({})) as { error?: string };
    throw new Error(data.error ?? `HTTP error ${response.status}`);
  }
}

export async function removeFromCartApi(cartId: string, productId: string): Promise<void> {
  const response = await fetch(`${BASE}/api/cart/remove`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cartId, productId }),
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({})) as { error?: string };
    throw new Error(data.error ?? `HTTP error ${response.status}`);
  }
}
