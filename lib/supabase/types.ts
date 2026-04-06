import type { Database } from './database.types'

export type { Database } from './database.types'

export type Category = 'Sanity' | 'Fortitude' | 'Harmony'
export type MarketType = 'Black' | 'Merchant'

// Domain types — rows from the DB
export type Profile = Database['public']['Tables']['profiles']['Row']
export type Bounty = Database['public']['Tables']['bounties']['Row']
export type HouseStats = Database['public']['Tables']['house_stats']['Row']
export type MarketState = Database['public']['Tables']['market_state']['Row']
