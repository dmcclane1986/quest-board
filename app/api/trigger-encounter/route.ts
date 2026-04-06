import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import type { Category } from '@/lib/supabase/types'

const ENCOUNTER_TITLES = [
  'A Stranger at the Gate',
  'The Midnight Alarm',
  'Chaos in the Kitchen',
  'The Overflowing Abyss',
  'The Lost Relic Hunt',
  'Diplomatic Incident in the Living Chamber',
  'The Forgotten Errand',
  'A Sudden Storm of Clutter',
  'The Mysterious Stench',
  'Emergency Provisions Required',
]

const ENCOUNTER_DESCRIPTIONS = [
  'An unexpected event demands immediate attention. Handle it before the realm suffers!',
  'Fate has conspired to test the household. Rise to meet the challenge.',
  'A random calamity has struck. Only a true hero can restore order.',
  'The mundane world intrudes with urgent demands. Show your mettle!',
  'Chaos reigns briefly — claim glory by resolving this unplanned crisis.',
]

const CATEGORIES: Category[] = ['Sanity', 'Fortitude', 'Harmony']

export async function POST() {
  try {
    const supabase = await createClient()

    const title = ENCOUNTER_TITLES[Math.floor(Math.random() * ENCOUNTER_TITLES.length)]
    const description = ENCOUNTER_DESCRIPTIONS[Math.floor(Math.random() * ENCOUNTER_DESCRIPTIONS.length)]
    const category = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)]
    const baseGold = Math.floor(Math.random() * 41) + 20 // 20-60
    const goldReward = Math.round(baseGold * 1.5)
    const xpReward = Math.floor(Math.random() * 21) + 15 // 15-35

    const expiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString()

    const { data, error } = await supabase
      .from('bounties')
      .insert({
        title,
        description,
        category,
        gold_reward: goldReward,
        xp_reward: xpReward,
        is_encounter: true,
        expires_at: expiresAt,
        is_completed: false,
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ bounty: data })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
