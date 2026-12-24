export type Person = { name: string; avatar_path: string }

export type Offer = {
  id: string
  host_id: string
  title: string
  description: string
  category: string
  starts_at: string
  ends_at: string
  area_name: string
  area_lat: number | null
  area_lng: number | null
  spots_total: number
  spots_filled: number
  cover_path: string | null
  cancelled: boolean
  host?: Person | null
}

export type Message = {
  id: number
  offer_id: string
  sender_id: string | null
  body: string
  type: 'text' | 'system'
  created_at: string
}
