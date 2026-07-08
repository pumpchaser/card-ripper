import type {
  BuyPackResponse,
  Card,
  CardSet,
  CollectionResponse,
  CollectionStats,
  OpenPackResponse,
} from '@/types'

const API_BASE = import.meta.env.VITE_API_URL ?? '/api'

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: response.statusText }))
    throw new Error(error.detail ?? 'Request failed')
  }

  return response.json() as Promise<T>
}

export const api = {
  getSets: () => request<CardSet[]>('/sets'),
  getCards: (setId?: number) =>
    request<Card[]>(setId ? `/cards?set_id=${setId}` : '/cards'),
  getCollection: (setId?: number) =>
    request<CollectionResponse>(setId ? `/collection?set_id=${setId}` : '/collection'),
  getCollectionStats: () => request<CollectionStats>('/collection/stats'),
  openPack: (setId: number, seed?: string) =>
    request<OpenPackResponse>('/open-pack', {
      method: 'POST',
      body: JSON.stringify({ set_id: setId, seed }),
    }),
  buyPack: (setId: number, quantity = 1) =>
    request<BuyPackResponse>('/buy-pack', {
      method: 'POST',
      body: JSON.stringify({ set_id: setId, quantity }),
    }),
  toggleFavorite: (cardId: number, isFavorite: boolean) =>
    request('/collection/favorite', {
      method: 'POST',
      body: JSON.stringify({ card_id: cardId, is_favorite: isFavorite }),
    }),
}
