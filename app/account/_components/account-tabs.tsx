"use client"

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import type { AccountCustomer } from "@/lib/shopify/types/customer"
import { accountContent } from "../_data"
import { OrdersTab } from "./orders-tab"
import { ProfileTab } from "./profile-tab"

const TAB = { orders: "orders", details: "details" } as const

export default function AccountTabs({ customer }: { customer: AccountCustomer }) {
  return (
    <Tabs defaultValue={TAB.orders} className="min-w-0 gap-block">
      <TabsList>
        <TabsTrigger value={TAB.orders}>{accountContent.tabs.orders}</TabsTrigger>
        <TabsTrigger value={TAB.details}>{accountContent.tabs.details}</TabsTrigger>
      </TabsList>
      <TabsContent value={TAB.orders}>
        <OrdersTab orders={customer.orders} />
      </TabsContent>
      <TabsContent value={TAB.details}>
        <ProfileTab customer={customer} />
      </TabsContent>
    </Tabs>
  )
}
