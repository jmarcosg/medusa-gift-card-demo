"use server"

import { sdk } from "@lib/config"
import medusaError from "@lib/util/medusa-error"
import { revalidateTag } from "next/cache"
import { getAuthHeaders, getCacheTag } from "./cookies"
import { listRegions } from "./regions"

export type StoreCreditAccount = {
  id: string
  code: string | null
  customer_id: string | null
  currency_code: string
  balance: number
}

export async function listStoreCreditAccounts(
  currencyCode: string
): Promise<StoreCreditAccount[]> {
  const authHeaders = await getAuthHeaders()
  if (!authHeaders) return []

  try {
    const { store_credit_accounts } = await sdk.client.fetch<{
      store_credit_accounts: StoreCreditAccount[]
    }>("/store/store-credit-accounts", {
      method: "GET",
      headers: { ...authHeaders },
      query: { currency_code: currencyCode.toLowerCase() },
      cache: "no-store",
    })
    return store_credit_accounts ?? []
  } catch (err) {
    console.error("[listStoreCreditAccounts] failed:", err)
    return []
  }
}

export async function listAllStoreCreditAccounts(): Promise<
  StoreCreditAccount[]
> {
  const authHeaders = await getAuthHeaders()
  if (!authHeaders) return []

  const regions = await listRegions().catch(() => [])
  const currencyCodes = Array.from(
    new Set(
      (regions ?? [])
        .map((r) => r.currency_code?.toLowerCase())
        .filter((c): c is string => Boolean(c))
    )
  )

  if (currencyCodes.length === 0) return []

  const results = await Promise.all(
    currencyCodes.map((code) => listStoreCreditAccounts(code))
  )

  return results.flat()
}

export async function claimGiftCard(
  _currentState: { success: boolean; error: string | null },
  formData: FormData
): Promise<{ success: boolean; error: string | null }> {
  const code = (formData.get("code") as string)?.trim()
  if (!code) {
    return { success: false, error: "Please enter a gift card code" }
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  return sdk.client
    .fetch<{ store_credit_account: StoreCreditAccount }>(
      "/store/store-credit-accounts/claim",
      {
        method: "POST",
        headers,
        body: { code },
      }
    )
    .then(async () => {
      const tag = await getCacheTag("store-credit-accounts")
      revalidateTag(tag)
      return { success: true, error: null }
    })
    .catch((err) => {
      const message =
        err instanceof Error ? err.message : medusaError(err) || String(err)
      return { success: false, error: String(message) }
    })
}
