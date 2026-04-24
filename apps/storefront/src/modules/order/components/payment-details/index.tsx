import { Container, Heading, Text } from "@modules/common/components/ui"

import { isStripeLike, paymentInfoMap } from "@lib/constants"
import Divider from "@modules/common/components/divider"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"

type PaymentDetailsProps = {
  order: HttpTypes.StoreOrder
}

const PaymentDetails = ({ order }: PaymentDetailsProps) => {
  const payment = order.payment_collections?.[0]?.payments?.[0]

  const giftCards =
    ((order as unknown as { gift_cards?: { code: string }[] }).gift_cards) ?? []
  const creditLines =
    ((order as unknown as { credit_lines?: { reference?: string | null }[] })
      .credit_lines) ?? []
  const hasGiftCardCredit = creditLines.some(
    (cl) => cl.reference === "gift-card"
  )
  const hasStoreCredit = creditLines.some(
    (cl) => cl.reference === "store-credit"
  )
  const paidByCredit = !payment && (hasGiftCardCredit || hasStoreCredit)
  const creditPaymentLabel =
    hasGiftCardCredit && hasStoreCredit
      ? "Paid with gift card + store credit"
      : hasStoreCredit
        ? "Paid with store credit"
        : "Paid with gift card"

  return (
    <div>
      <Heading level="h2" className="flex flex-row text-3xl-regular my-6">
        Payment
      </Heading>
      <div>
        {paidByCredit && (
          <div className="flex flex-col w-full" data-testid="payment-credit">
            <Text className="txt-medium-plus text-ui-fg-base mb-1">
              Payment method
            </Text>
            <Text className="txt-medium text-ui-fg-subtle">
              {creditPaymentLabel}
              {hasGiftCardCredit && giftCards.length > 0
                ? ` (${giftCards.map((gc) => gc.code).join(", ")})`
                : ""}
            </Text>
          </div>
        )}
        {payment && (
          <div className="flex items-start gap-x-1 w-full">
            <div className="flex flex-col w-1/3">
              <Text className="txt-medium-plus text-ui-fg-base mb-1">
                Payment method
              </Text>
              <Text
                className="txt-medium text-ui-fg-subtle"
                data-testid="payment-method"
              >
                {paymentInfoMap[payment.provider_id].title}
              </Text>
            </div>
            <div className="flex flex-col w-2/3">
              <Text className="txt-medium-plus text-ui-fg-base mb-1">
                Payment details
              </Text>
              <div className="flex gap-2 txt-medium text-ui-fg-subtle items-center">
                <Container className="flex items-center h-7 w-fit p-2 bg-ui-button-neutral-hover">
                  {paymentInfoMap[payment.provider_id].icon}
                </Container>
                <Text data-testid="payment-amount">
                  {isStripeLike(payment.provider_id) && payment.data?.card_last4
                    ? `**** **** **** ${payment.data.card_last4}`
                    : `${convertToLocale({
                        amount: payment.amount,
                        currency_code: order.currency_code,
                      })} paid at ${new Date(
                        payment.created_at ?? ""
                      ).toLocaleString()}`}
                </Text>
              </div>
            </div>
          </div>
        )}
      </div>

      <Divider className="mt-8" />
    </div>
  )
}

export default PaymentDetails
