export interface User {
  id: number
  username: string
  email: string
  starting_balance: number
  current_balance: number
  created_at: string
}

export interface AuthResponse {
  access_token: string
  token_type: string
  user: User
}

export interface Card {
  id: number
  set_id: number
  name: string
  number: string
  rarity: string
  card_type: string
  artwork_url: string
  foil_type: string
  flavor_text?: string | null
  pull_weight: number
  tags: string[]
}

export interface CardSet {
  id: number
  slug: string
  name: string
  description?: string | null
  artwork_url?: string | null
  total_cards: number
  pack_price: number
  is_active: boolean
  packs_owned: number
  completion_percentage: number
  cards_collected: number
}

export interface OwnedCard {
  id: number
  card_id: number
  duplicate_count: number
  is_favorite: boolean
  first_acquired_at: string
  last_acquired_at: string
  card: Card
}

export interface OpenedCard extends Card {
  slot_index: number
  resolved_rarity: string
  is_new: boolean
}

export interface OpenPackResponse {
  opening_id: number
  set_id: number
  seed: string
  cards: OpenedCard[]
  currency: number
}

export interface CollectionResponse {
  set_id: number | null
  total_cards: number
  unique_cards: number
  completion_percentage: number
  currency: number
  packs_owned: number
  cards: OwnedCard[]
}

export interface CollectionStats {
  currency: number
  total_cards: number
  unique_cards: number
  total_packs_owned: number
  sets: CardSet[]
}

export interface BuyPackResponse {
  set_id: number
  packs_owned: number
  currency: number
  cost: number
}

export type SortOption = 'number' | 'name' | 'rarity' | 'recent'
export type FilterOption = 'all' | 'owned' | 'missing' | 'favorites' | 'duplicates'

export const RARITY_ORDER: Record<string, number> = {
  Common: 1,
  Uncommon: 2,
  Reverse: 3,
  Rare: 4,
  Holo: 5,
  'Ultra Rare': 6,
  'Secret Rare': 7,
  'God Rare': 8,
}

export const RARE_RARITIES = new Set(['Rare', 'Holo', 'Ultra Rare', 'Secret Rare', 'God Rare'])
