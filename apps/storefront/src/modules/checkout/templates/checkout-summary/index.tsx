import { Heading } from "@modules/common/components/ui"

import { listStoreCreditAccounts } from "@lib/data/store-credit"
import ItemsPreviewTemplate from "@modules/cart/templates/preview"
import DiscountCode from "@modules/checkout/components/discount-code"
import GiftCardCode from "@modules/checkout/components/gift-card-code"
import StoreCreditToggle from "@modules/checkout/components/store-credit-toggle"
import CartTotals from "@modules/common/components/cart-totals"
import Divider from "@modules/common/components/divider"
import { HttpTypes } from "@medusajs/types"

const CheckoutSummary = async ({ cart }: { cart: HttpTypes.StoreCart }) => {
  const storeCreditAccounts = cart.currency_code
    ? await listStoreCreditAccounts(cart.currency_code)
    : []

  return (
    <div className="sticky top-0 flex flex-col-reverse small:flex-col gap-y-8 py-8 small:py-0 ">
      <div className="w-full bg-white flex flex-col">
        <Divider className="my-6 small:hidden" />
        <Heading
          level="h2"
          className="flex flex-row text-3xl-regular items-baseline"
        >
          In your Cart
        </Heading>
        <Divider className="my-6" />
        <CartTotals totals={cart} />
        <ItemsPreviewTemplate cart={cart} />
        <div className="my-6">
          <DiscountCode cart={cart} />
        </div>
        <div className="my-6">
          <GiftCardCode cart={cart} />
        </div>
        <div className="my-6">
          <StoreCreditToggle cart={cart} accounts={storeCreditAccounts} />
        </div>
      </div>
    </div>
  )
}

export default CheckoutSummary
