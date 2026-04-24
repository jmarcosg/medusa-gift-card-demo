"use server"

import { sdk } from "@lib/config"
import medusaError from "@lib/util/medusa-error"
import { revalidateTag } from "next/cache"
import { getAuthHeaders, getCacheOptions, getCacheTag } from "./cookies"

export type StoreCreditAccount = {
  id: string
  code: string | null
  customer_id: string | null
  currency_code: string
  balance: number
}

export async function listStoreCreditAccounts(): Promise<StoreCreditAccount[]> {
  const authHeaders = await getAuthHeaders()
  if (!authHeaders) return []

  const next = {
    ...(await getCacheOptions("store-credit-accounts")),
  }

  return await sdk.client
    .fetch<{ store_credit_accounts: StoreCreditAccount[] }>(
      "/store/store-credit-accounts",
      {
        method: "GET",
        headers: { ...authHeaders },
        next,
        cache: "force-cache",
      }
    )
    .then(({ store_credit_accounts }) => store_credit_accounts)
    .catch(() => [])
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
