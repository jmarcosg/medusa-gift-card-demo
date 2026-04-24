"use client"

import { Badge, Heading, Input, Label, Text } from "@modules/common/components/ui"
import React from "react"

import { applyGiftCard, removeGiftCard } from "@lib/data/cart"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import Trash from "@modules/common/icons/trash"
import ErrorMessage from "../error-message"
import { SubmitButton } from "../submit-button"

type GiftCard = {
  id: string
  code: string
  value: number
  currency_code: string
}

type GiftCardCodeProps = {
  cart: HttpTypes.StoreCart & { gift_cards?: GiftCard[] }
}

const GiftCardCode: React.FC<GiftCardCodeProps> = ({ cart }) => {
  const [isOpen, setIsOpen] = React.useState(false)
  const [errorMessage, setErrorMessage] = React.useState("")

  const giftCards = cart.gift_cards ?? []

  const handleRemove = async (code: string) => {
    try {
      await removeGiftCard(code)
    } catch (e) {
      setErrorMessage(e instanceof Error ? e.message : String(e))
    }
  }

  const handleApply = async (formData: FormData) => {
    setErrorMessage("")
    const code = formData.get("code")?.toString().trim()
    if (!code) return

    const input = document.getElementById(
      "gift-card-input"
    ) as HTMLInputElement | null

    try {
      await applyGiftCard(code)
      if (input) input.value = ""
    } catch (e) {
      setErrorMessage(e instanceof Error ? e.message : String(e))
    }
  }

  return (
    <div className="w-full bg-white flex flex-col">
      <div className="txt-medium">
        <form action={(a) => handleApply(a)} className="w-full mb-5">
          <Label className="flex gap-x-1 my-2 items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              type="button"
              className="txt-medium text-ui-fg-interactive hover:text-ui-fg-interactive-hover"
              data-testid="add-gift-card-button"
            >
              Add Gift Card Code
            </button>
          </Label>

          {isOpen && (
            <>
              <div className="flex w-full gap-x-2">
                <Input
                  className="size-full"
                  id="gift-card-input"
                  name="code"
                  type="text"
                  autoFocus={false}
                  data-testid="gift-card-input"
                />
                <SubmitButton
                  variant="secondary"
                  data-testid="gift-card-apply-button"
                >
                  Apply
                </SubmitButton>
              </div>

              <ErrorMessage
                error={errorMessage}
                data-testid="gift-card-error-message"
              />
            </>
          )}
        </form>

        {giftCards.length > 0 && (
          <div className="w-full flex items-center">
            <div className="flex flex-col w-full">
              <Heading className="txt-medium mb-2">
                Gift card(s) applied:
              </Heading>

              {giftCards.map((giftCard) => (
                <div
                  key={giftCard.id}
                  className="flex items-center justify-between w-full max-w-full mb-2"
                  data-testid="gift-card-row"
                >
                  <Text className="flex gap-x-1 items-baseline txt-small-plus w-4/5 pr-1">
                    <span className="truncate" data-testid="gift-card-code">
                      <Badge color="grey">{giftCard.code}</Badge>{" "}
                      (
                      {convertToLocale({
                        amount: +giftCard.value,
                        currency_code: giftCard.currency_code,
                      })}
                      )
                    </span>
                  </Text>
                  <button
                    className="flex items-center"
                    onClick={() => handleRemove(giftCard.code)}
                    data-testid="remove-gift-card-button"
                  >
                    <Trash size={14} />
                    <span className="sr-only">
                      Remove gift card from order
                    </span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default GiftCardCode
