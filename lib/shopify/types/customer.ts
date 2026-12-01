// Customer Account API shapes used by the account area — one definition instead of three

export type Money = { amount: string; currencyCode: string }

export type OrderSummary = {
  id: string
  name: string
  processedAt: string
  fulfillmentStatus: string
  financialStatus?: string | null
  paymentInformation: { totalPaidAmount: Money } | null
  totalPrice: Money
}

export type AccountCustomer = {
  firstName: string | null
  lastName: string | null
  displayName: string
  email: string | null
  orders: OrderSummary[]
}
