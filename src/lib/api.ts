import { Call, Preference } from './types'

export async function getPreferences(): Promise<Preference[]> {
  const response = await fetch(`/api/preferences`)
  if (!response.ok) {
    throw new Error('Failed to fetch preferences')
  }
  return response.json()
}

export async function updatePreference(category: string, routed_mode: Preference['routed_mode']): Promise<Preference> {
  const response = await fetch(`/api/preferences`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ category, routed_mode }),
  })
  if (!response.ok) {
    throw new Error('Failed to update preference')
  }
  return response.json()
}

export async function getCalls(): Promise<Call[]> {
  const response = await fetch(`/api/calls`)
  if (!response.ok) {
    return []
  }
  return response.json()
}
