"use client"

import React, { useState, useTransition } from "react"

import { applyStoreCredit, removeStoreCredit } from "@lib/data/cart"
import { StoreCreditAccount } from "@lib/data/store-credit"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import { Button, Text } from "@modules/common/components/ui"
import ErrorMessage from "../error-message"

type CreditLine = {
  id: string
  amount: number
  reference?: string | null
}

type StoreCreditToggleProps = {
  cart: HttpTypes.StoreCart & { credit_lines?: CreditLine[] }
  accounts: StoreCreditAccount[]
}

const StoreCreditToggle: React.FC<StoreCreditToggleProps> = ({
  cart,
  accounts,
}) => {
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  const matchingAccounts = accounts.filter(
    (a) =>
      a.currency_code?.toLowerCase() === cart.currency_code?.toLowerCase() &&
      Number(a.balance ?? 0) > 0
  )

  if (matchingAccounts.length === 0) {
    return null
  }

  const availableBalance = matchingAccounts.reduce(
    (sum, a) => sum + Number(a.balance ?? 0),
    0
  )

  const appliedStoreCreditLines = (cart.credit_lines ?? []).filter(
    (cl) => cl.reference === "store-credit"
  )
  const appliedAmount = appliedStoreCreditLines.reduce(
    (sum, cl) => sum + Number(cl.amount ?? 0),
    0
  )
  const isApplied = appliedAmount > 0

  const handleApply = () => {
    setError(null)
    startTransition(async () => {
      try {
        await applyStoreCredit()
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e))
      }
    })
  }

  const handleRemove = () => {
    setError(null)
    startTransition(async () => {
      try {
        await removeStoreCredit()
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e))
      }
    })
  }

  return (
    <div className="w-full bg-white flex flex-col" data-testid="store-credit-toggle">
      <div className="flex items-center justify-between gap-x-2">
        <div className="flex flex-col">
          <Text className="txt-medium-plus text-ui-fg-base">Store credit</Text>
          <Text className="txt-small text-ui-fg-subtle">
            {isApplied
              ? `${convertToLocale({
                  amount: appliedAmount,
                  currency_code: cart.currency_code,
                })} applied to this order`
              : `You have ${convertToLocale({
                  amount: availableBalance,
                  currency_code: cart.currency_code,
                })} available`}
          </Text>
        </div>
        {isApplied ? (
          <Button
            variant="secondary"
            size="small"
            onClick={handleRemove}
            isLoading={pending}
            data-testid="remove-store-credit-button"
          >
            Remove
          </Button>
        ) : (
          <Button
            variant="secondary"
            size="small"
            onClick={handleApply}
            isLoading={pending}
            data-testid="apply-store-credit-button"
          >
            Apply
          </Button>
        )}
      </div>
      <ErrorMessage error={error} data-testid="store-credit-error" />
    </div>
  )
}

export default StoreCreditToggle
