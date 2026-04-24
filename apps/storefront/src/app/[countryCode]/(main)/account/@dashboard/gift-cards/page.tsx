import { Metadata } from "next"
import { notFound } from "next/navigation"

import { retrieveCustomer } from "@lib/data/customer"
import { listAllStoreCreditAccounts } from "@lib/data/store-credit"
import GiftCardRedemption from "@modules/account/components/gift-card-redemption"

export const metadata: Metadata = {
  title: "Gift Cards",
  description: "Redeem gift cards and view your store credit balance",
}

export default async function GiftCardsPage() {
  const customer = await retrieveCustomer()

  if (!customer) {
    notFound()
  }

  const accounts = await listAllStoreCreditAccounts()

  return (
    <div className="w-full" data-testid="gift-cards-page-wrapper">
      <div className="mb-8 flex flex-col gap-y-4">
        <h1 className="text-2xl-semi">Gift Cards</h1>
        <p className="text-base-regular">
          Redeem a gift card code to add its balance to your account and apply
          it at checkout.
        </p>
      </div>
      <GiftCardRedemption accounts={accounts} />
    </div>
  )
}
