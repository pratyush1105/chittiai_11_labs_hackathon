import { Call, Preference } from './types'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export async function getPreferences(): Promise<Preference[]> {
  const response = await fetch(`${API_BASE_URL}/api/preferences`)
  if (!response.ok) {
    throw new Error('Failed to fetch preferences')
  }
  return response.json()
}

export async function updatePreference(category: string, routed_mode: Preference['routed_mode']): Promise<Preference> {
  const response = await fetch(`${API_BASE_URL}/api/preferences`, {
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
  // Assuming this endpoint exists or will be added as per audit
  const response = await fetch(`${API_BASE_URL}/api/calls`)
  if (!response.ok) {
    // Graceful fallback to empty array if endpoint not implemented yet
    return []
  }
  return response.json()
}
