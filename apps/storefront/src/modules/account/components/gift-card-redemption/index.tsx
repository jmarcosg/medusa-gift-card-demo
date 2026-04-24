"use client"

import React, { useActionState, useEffect } from "react"

import { claimGiftCard, StoreCreditAccount } from "@lib/data/store-credit"
import { convertToLocale } from "@lib/util/money"
import Input from "@modules/common/components/input"
import { Badge, Heading, Text } from "@modules/common/components/ui"
import ErrorMessage from "@modules/checkout/components/error-message"
import { SubmitButton } from "@modules/checkout/components/submit-button"

type GiftCardRedemptionProps = {
  accounts: StoreCreditAccount[]
}

const initialState = { success: false, error: null as string | null }

const GiftCardRedemption: React.FC<GiftCardRedemptionProps> = ({ accounts }) => {
  const [state, formAction] = useActionState(claimGiftCard, initialState)
  const formRef = React.useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset()
    }
  }, [state.success])

  const totalByCurrency = accounts.reduce<Record<string, number>>(
    (acc, account) => {
      acc[account.currency_code] =
        (acc[account.currency_code] ?? 0) + Number(account.balance ?? 0)
      return acc
    },
    {}
  )

  return (
    <div className="w-full flex flex-col gap-y-8" data-testid="gift-card-redemption">
      <div className="flex flex-col gap-y-4">
        <Heading level="h2" className="text-xl-semi">
          Redeem a gift card
        </Heading>
        <Text className="text-base-regular">
          Enter your gift card code to add the balance to your account. You can
          use the balance at checkout on any future order.
        </Text>
        <form ref={formRef} action={formAction} className="flex flex-col gap-y-2">
          <div className="flex gap-x-2 items-end">
            <div className="flex-1">
              <Input
                label="Gift card code"
                name="code"
                required
                data-testid="redeem-gift-card-input"
              />
            </div>
            <SubmitButton
              variant="primary"
              data-testid="redeem-gift-card-button"
            >
              Redeem
            </SubmitButton>
          </div>
          <ErrorMessage error={state.error} data-testid="redeem-error" />
          {state.success && (
            <Text className="text-ui-fg-interactive txt-small">
              Gift card redeemed! Your balance has been updated.
            </Text>
          )}
        </form>
      </div>

      <div className="flex flex-col gap-y-4">
        <Heading level="h2" className="text-xl-semi">
          Your balance
        </Heading>
        {accounts.length === 0 ? (
          <Text className="text-base-regular text-ui-fg-subtle">
            You don't have any store credit yet. Redeem a gift card to get
            started.
          </Text>
        ) : (
          <div className="flex flex-col gap-y-4">
            <div className="flex flex-wrap gap-3">
              {Object.entries(totalByCurrency).map(([currency, amount]) => (
                <Badge key={currency} color="green" className="text-base-semi">
                  {convertToLocale({
                    amount: Number(amount),
                    currency_code: currency,
                  })}
                </Badge>
              ))}
            </div>
            <ul className="flex flex-col gap-y-2">
              {accounts.map((account) => (
                <li
                  key={account.id}
                  className="flex items-center justify-between border border-ui-border-base rounded-rounded px-4 py-3"
                  data-testid="store-credit-account-row"
                >
                  <div className="flex flex-col">
                    <Text className="txt-small-plus">
                      {account.code ?? `Account ${account.id.slice(-6)}`}
                    </Text>
                    <Text className="txt-small text-ui-fg-subtle uppercase">
                      {account.currency_code}
                    </Text>
                  </div>
                  <Text className="txt-medium">
                    {convertToLocale({
                      amount: Number(account.balance ?? 0),
                      currency_code: account.currency_code,
                    })}
                  </Text>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}

export default GiftCardRedemption
