// Customer Account API queries (for Shopify Customer Accounts / OIDC).
// These are NOT Storefront API "classic customer" queries.

export const CUSTOMER_PROFILE_QUERY = /* GraphQL */ `
  query CustomerProfile {
    customer {
      id
      firstName
      lastName
      displayName
      emailAddress {
        emailAddress
      }
      phoneNumber {
        phoneNumber
      }
    }
  }
`;

export const CUSTOMER_UPDATE_MUTATION = /* GraphQL */ `
  mutation CustomerUpdate($input: CustomerUpdateInput!) {
    customerUpdate(input: $input) {
      customer {
        id
        firstName
        lastName
      }
      userErrors {
        field
        message
        code
      }
    }
  }
`;



export const CUSTOMER_ORDERS_QUERY = /* GraphQL */ `
  query CustomerOrders($first: Int!) {
    customer {
      orders(first: $first, reverse: true) {
        nodes {
          id
          name
          processedAt
          financialStatus
          fulfillmentStatus

          paymentInformation {
            totalPaidAmount {
              amount
              currencyCode
            }
          }

          totalPrice {
            amount
            currencyCode
          }
          
        }
      }
    }
  }
`;

export const ORDER_DETAILS_QUERY = /* GraphQL */ `
  query OrderDetails($id: ID!, $lineItemsFirst: Int!) {
    order(id: $id) {
      id
      name
      createdAt
      processedAt
      financialStatus
      fulfillmentStatus

      totalPrice {
        amount
        currencyCode
      }

      totalRefunded {
        amount
        currencyCode
      }

      refunds {
        id
        createdAt
        updatedAt
        returnName
        totalRefunded {
          amount
          currencyCode
        }
      }

      transactions {
        id
        kind
        status
        createdAt
        processedAt
        transactionAmount {
          shopMoney {
            amount
            currencyCode
          }
          presentmentMoney {
            amount
            currencyCode
          }
        }
      }

      shippingLine {
        title
        handle
        originalPrice {
          amount
          currencyCode
        }
      }

      fulfillments(first: 10) {
        nodes {
          id
          createdAt
          updatedAt
          trackingInformation {
            company
            number
            url
          }
        }
      }

      returns(first: 20) {
        nodes {
          id
          name
          status
          returnLineItems(first: 100) {
            nodes {
              quantity
              lineItem {
                id
              }
            }
          }
        }
      }

      lineItems(first: $lineItemsFirst) {
        nodes {
          id
          name
          title
          quantity
          refundableQuantity

          variantTitle
          variantOptions {
            name
            value
          }

          price {
            amount
            currencyCode
          }

          totalPrice {
            amount
            currencyCode
          }

          currentTotalPrice {
            amount
            currencyCode
          }

          image {
            url
            altText
          }
        }
      }
    }
  }
`;

// Return dates, fetched separately from ORDER_DETAILS_QUERY on purpose: if these fields
// aren't available in the account's API version, the main order details still load.
export const ORDER_RETURN_DATES_QUERY = /* GraphQL */ `
  query OrderReturnDates($id: ID!) {
    order(id: $id) {
      returns(first: 20) {
        nodes {
          id
          createdAt
          updatedAt
          closedAt
        }
      }
    }
  }
`;
