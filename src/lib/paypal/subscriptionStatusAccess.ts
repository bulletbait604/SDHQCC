/** Who may read a PayPal subscription status row. */
export function canReadSubscriptionStatus(input: {
  sessionUsername: string
  requestedUsername: string
  staff: boolean
}): boolean {
  const session = input.sessionUsername.replace(/^@/, '').trim().toLowerCase()
  const requested = input.requestedUsername.replace(/^@/, '').trim().toLowerCase()
  if (!session || !requested) return false
  if (requested === session) return true
  return input.staff
}
