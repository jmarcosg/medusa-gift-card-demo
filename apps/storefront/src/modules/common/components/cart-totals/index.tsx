"use client"

import { convertToLocale } from "@lib/util/money"
import React from "react"

type GiftCardLine = { id: string; code: string }
type CreditLine = {
  id: string
  amount: number
  reference?: string | null
  reference_id?: string | null
}

type CartTotalsProps = {
  totals: {
    total?: number | null
    subtotal?: number | null
    tax_total?: number | null
    currency_code: string
    item_subtotal?: number | null
    shipping_subtotal?: number | null
    discount_subtotal?: number | null
    gift_cards?: GiftCardLine[] | null
    credit_lines?: CreditLine[] | null
  }
}

const CartTotals: React.FC<CartTotalsProps> = ({ totals }) => {
  const {
    currency_code,
    total,
    tax_total,
    item_subtotal,
    shipping_subtotal,
    discount_subtotal,
    gift_cards,
    credit_lines,
  } = totals

  const giftCardLines = (credit_lines ?? []).filter(
    (cl) => cl.reference === "gift-card"
  )
  const giftCardCodeById = new Map(
    (gift_cards ?? []).map((gc) => [gc.id, gc.code])
  )
  const storeCreditTotal = (credit_lines ?? [])
    .filter((cl) => cl.reference === "store-credit")
    .reduce((sum, cl) => sum + (Number(cl.amount) || 0), 0)

  return (
    <div>
      <div className="flex flex-col gap-y-2 txt-medium text-ui-fg-subtle ">
        <div className="flex items-center justify-between">
          <span>Subtotal (excl. shipping and taxes)</span>
          <span data-testid="cart-subtotal" data-value={item_subtotal || 0}>
            {convertToLocale({ amount: item_subtotal ?? 0, currency_code })}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span>Shipping</span>
          <span data-testid="cart-shipping" data-value={shipping_subtotal || 0}>
            {convertToLocale({ amount: shipping_subtotal ?? 0, currency_code })}
          </span>
        </div>
        {!!discount_subtotal && (
          <div className="flex items-center justify-between">
            <span>Discount</span>
            <span
              className="text-ui-fg-interactive"
              data-testid="cart-discount"
              data-value={discount_subtotal || 0}
            >
              -{" "}
              {convertToLocale({
                amount: discount_subtotal ?? 0,
                currency_code,
              })}
            </span>
          </div>
        )}
        {giftCardLines.map((line) => {
          const code = line.reference_id
            ? giftCardCodeById.get(line.reference_id)
            : undefined
          return (
            <div
              key={line.id}
              className="flex items-center justify-between"
              data-testid="cart-gift-card"
            >
              <span>Gift card{code ? ` (${code})` : ""}</span>
              <span
                className="text-ui-fg-interactive"
                data-value={Number(line.amount) || 0}
              >
                -{" "}
                {convertToLocale({
                  amount: Number(line.amount) || 0,
                  currency_code,
                })}
              </span>
            </div>
          )
        })}
        {storeCreditTotal > 0 && (
          <div
            className="flex items-center justify-between"
            data-testid="cart-store-credit"
          >
            <span>Store credit</span>
            <span
              className="text-ui-fg-interactive"
              data-value={storeCreditTotal}
            >
              -{" "}
              {convertToLocale({
                amount: storeCreditTotal,
                currency_code,
              })}
            </span>
          </div>
        )}
        <div className="flex justify-between">
          <span className="flex gap-x-1 items-center ">Taxes</span>
          <span data-testid="cart-taxes" data-value={tax_total || 0}>
            {convertToLocale({ amount: tax_total ?? 0, currency_code })}
          </span>
        </div>
      </div>
      <div className="h-px w-full border-b border-gray-200 my-4" />
      <div className="flex items-center justify-between text-ui-fg-base mb-2 txt-medium ">
        <span>Total</span>
        <span
          className="txt-xlarge-plus"
          data-testid="cart-total"
          data-value={total || 0}
        >
          {convertToLocale({ amount: total ?? 0, currency_code })}
        </span>
      </div>
      <div className="h-px w-full border-b border-gray-200 mt-4" />
    </div>
  )
}

export default CartTotals
