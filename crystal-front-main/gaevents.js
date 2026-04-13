const trackViewItem = (itemId, itemName) => {
  // window.dataLayer.push({
  //   event: 'ecommerceEvent',
  //   ecommerce: {
  //     currencyCode: 'INR',
  //     detail: {
  //       actionField: { action: 'detail' },
  //       products: [{
  //         id: itemId,
  //         name: itemName,
  //       }],
  //     },
  //   },
  // });
};

const trackViewItemList = (category) => {
  // window.dataLayer.push({
  //   event: 'ecommerceEvent',
  //   ecommerce: {
  //     currencyCode: 'INR',
  //     detail: {
  //       actionField: { action: 'view' },
  //       products: [{
  //         category: category,
  //       }],
  //     },
  //   },
  // });
};

const trackViewCart = (cartId, totalAmount) => {
  // window.dataLayer.push({
  //   event: 'ecommerceEvent',
  //   ecommerce: {
  //     currencyCode: 'INR',
  //     detail: {
  //       actionField: { action: 'checkout' },
  //       products: [{
  //         id: cartId,
  //         name: `Cart ID: ${cartId}, Total Amount: ${totalAmount}`,
  //       }],
  //     },
  //   },
  // });
};

const trackAddToCart = (itemId, itemName, quantity, price) => {
  // Assuming 'dataLayer' is the correct variable name, but it might vary
  // window.dataLayer.push({
  //   event: 'ecommerceEvent',
  //   ecommerce: {
  //     currencyCode: 'INR',
  //     add: {
  //       products: [{
  //         id: itemId,
  //         name: itemName,
  //         price: price,
  //         quantity: quantity,
  //       }],
  //     },
  //   },
  // });

  // Verify that Facebook Pixel is initialized before calling fbq
  // if (typeof fbq === 'function') {
  //   fbq('track', 'AddToCart', {
  //     content_ids: [itemId],
  //     content_name: itemName,
  //     content_category: '',
  //     content_type: 'product',
  //     value: price,
  //     currency: "INR"
  //   });
  // }
};


const trackRemoveFromCart = (itemName) => {
  window.dataLayer.push({
    event: 'ecommerceEvent',
    ecommerce: {
      currencyCode: 'INR',
      remove: {
        products: [{
          name: itemName,
        }],
      },
    },
  });
};

const trackBeginCheckout = (checkoutStep, items) => {
  window.dataLayer.push({
    event: 'ecommerceEvent',
    ecommerce: {
      currencyCode: 'INR',
      checkout: {
        actionField: { step: checkoutStep },
        products: items.map(item => ({
          id: item.product_name,
          name: item.product_name,
          price: item.totalprice,
          quantity: item.qty,
        })),
      },
    },
  });
};

const trackPurchase = (transactionId, affiliation, revenue, shipping, tax, items) => {
  // window.dataLayer.push({
  //   event: 'ecommerceEvent',
  //   ecommerce: {
  //     currencyCode: 'INR',
  //     purchase: {
  //       actionField: {
  //         id: transactionId,
  //         affiliation,
  //         revenue,
  //         shipping,
  //         tax,
  //       },
  //       products: items.map(item => ({
  //         id: item.product_name,
  //         name: item.product_name,
  //         price: item.totalprice,
  //         quantity: item.qty,
  //       })),
  //     },
  //   },
  // });
  if (typeof fbq === 'function') {
    fbq('track', 'Purchase', {
      content_ids: items.map(item => item.Sk),
      content_name: items.map(item => item.name).join(', '), // Concatenate item names
      content_category: '',
      content_type: 'product',
      value: revenue,
      currency: 'INR',
    });
  }
};
const trackPixelPurchase = ( revenue, items) => {
  if (typeof fbq === 'function') {
    fbq('track', 'Purchase', {
      content_ids: items.map(item => item.item_name),
      content_name: items.map(item => item.item_name).join(', '), // Concatenate item names
      content_category: '',
      content_type: 'product',
      value: revenue,
      currency: 'INR',
    });
  }
};

export { trackViewItem, trackViewItemList, trackAddToCart, trackViewCart, trackRemoveFromCart, trackBeginCheckout, trackPurchase, trackPixelPurchase };
