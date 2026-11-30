import { isPayPalSandbox, paypalApiBase } from '@/lib/paypalEnv'
import { getPayPalAccessToken } from '@/lib/paypalServerApi'

export type WebhookSignatureResult = 'verified' | 'rejected' | 'not-configured'

function webhookId(): string {
  if (isPayPalSandbox()) {
    return (
      process.env.PAYPAL_WEBHOOK_ID_SANDBOX?.trim() ||
      process.env.PAYPAL_WEBHOOK_ID?.trim() ||
      ''
    )
  }
  return process.env.PAYPAL_WEBHOOK_ID?.trim() || ''
}

function paypalCertUrl(value: string): boolean {
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:') return false
    const host = url.hostname.toLowerCase()
    return host === 'paypal.com' || host.endsWith('.paypal.com')
  } catch {
    return false
  }
}

/**
 * PayPal webhook signature check (verify-webhook-signature).
 * When no webhook id is configured, callers keep the existing PayPal API re-check.
 */
export async function verifyPayPalWebhookSignature(
  headers: Headers,
  event: unknown
): Promise<WebhookSignatureResult> {
  const id = webhookId()
  if (!id) return 'not-configured'

  const transmissionId = headers.get('paypal-transmission-id')
  const transmissionTime = headers.get('paypal-transmission-time')
  const certUrl = headers.get('paypal-cert-url')
  const authAlgo = headers.get('paypal-auth-algo')
  const transmissionSig = headers.get('paypal-transmission-sig')
  if (!transmissionId || !transmissionTime || !certUrl || !authAlgo || !transmissionSig) {
    return 'rejected'
  }
  if (!paypalCertUrl(certUrl)) return 'rejected'

  const accessToken = await getPayPalAccessToken()
  if (!accessToken) return 'rejected'

  const response = await fetch(`${paypalApiBase()}/v1/notifications/verify-webhook-signature`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      auth_algo: authAlgo,
      cert_url: certUrl,
      transmission_id: transmissionId,
      transmission_sig: transmissionSig,
      transmission_time: transmissionTime,
      webhook_id: id,
      webhook_event: event,
    }),
  })

  if (!response.ok) return 'rejected'
  const data = (await response.json()) as { verification_status?: string }
  return data.verification_status === 'SUCCESS' ? 'verified' : 'rejected'
}
