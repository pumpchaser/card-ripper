import type {
  AuthResponse,
  BuyPackResponse,
  Card,
  CardSet,
  CollectionResponse,
  CollectionStats,
  OpenPackResponse,
  User,
} from '@/types'

const API_BASE = import.meta.env.VITE_API_URL ?? '/api'
const TOKEN_KEY = 'card_ripper_token'

function getAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem(TOKEN_KEY)
  return token ? { Authorization: `Bearer ${token}` } : {}
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
      ...options?.headers,
    },
    ...options,
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: response.statusText }))
    const detail = error.detail
    const message = typeof detail === 'string' ? detail : 'Request failed'
    throw new Error(message)
  }

  return response.json() as Promise<T>
}

export const api = {
  register: (username: string, email: string, password: string) =>
    request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, email, password }),
    }),

  login: (username: string, password: string) =>
    request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),

  getMe: () => request<User>('/auth/me'),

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
