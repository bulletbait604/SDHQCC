import test from 'node:test'
import assert from 'node:assert/strict'
import { canReadSubscriptionStatus } from './subscriptionStatusAccess'

test('a user can read only their own subscription status', () => {
  assert.equal(
    canReadSubscriptionStatus({
      sessionUsername: 'BulletBait',
      requestedUsername: '@bulletbait',
      staff: false,
    }),
    true
  )
  assert.equal(
    canReadSubscriptionStatus({
      sessionUsername: 'bulletbait',
      requestedUsername: 'someoneelse',
      staff: false,
    }),
    false
  )
})

test('staff can read another user subscription status', () => {
  assert.equal(
    canReadSubscriptionStatus({
      sessionUsername: 'owner',
      requestedUsername: 'someoneelse',
      staff: true,
    }),
    true
  )
})
