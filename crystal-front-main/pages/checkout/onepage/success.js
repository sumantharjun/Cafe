import Head from 'next/head'
import React, { useState } from 'react'
import axiosInstance from "@/axiosConfig";
import cookie from 'js-cookie';
import { useEffect } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import { trackPixelPurchase } from '../../../gaevents';
import ApiBaseUrl from '../../../config';

export const getServerSideProps = async (context) => {
  try {
    const Response = await axiosInstance.post('/bookings/getForGaRevenue', { booking_id: context.query.booking_code })
    return {
      props: Response.data.data,
    }
  } catch (error) {
    return {
      notFound: true,
    };
  }
}
// const audateCcavanue = async ()=>{
//   const params = new URLSearchParams(location.search);
//   const encResp = params.get('encResp');

//   if (encResp) {
//     axiosInstance.post('/updateCCAvanuePaymentStatus', { encResp })
//           .then(response => {
//               console.log('Payment response handled:', response.data);
//           })
//           .catch(error => {
//               console.error('Error handling payment response:', error);
//           });
//   }
// }
function Thankyou(props) {
  useEffect(()=>{
    if(!props.adminGaRevenue){
      trackPixelPurchase(props.total_payment, props.bookingdetail.map((cc) => {
        return {
          item_id: cc.product_SKUCode,
          item_name: cc.product_name,
        }
      }))
    }
    // if(props.paymentmethod == "CC Avenue"){
    //   audateCcavanue()
    // }
  },[])
  let obj = {
    event: "purchase",
    ecommerce: {
      transaction_id: props.booking_code,
      value: props.total_payment,
      tax: props.gst,
      shipping: props.deliveryCharges,
      currency: "INR",
      items:props.bookingdetail.map((cc) => {
        return {
          item_id: cc.product_SKUCode,
          item_name: cc.product_name,
          currency: "INR",
          price: cc.price,
          quantity: cc.qty,
          categoryNames:[],
          discount:0,
          item_brand:"seacatchindia"
        }
      })
    }
  }
//   return array_merge(array_filter([
//     'item_id' => ($this->config->getProductAttribute() == 'sku')
//         ? $orderItem->getSku()
//         : $this->getProductAttributeValue($product, $this->config->getProductAttribute()),
//     'item_name' => $orderItem->getName(),
//     'discount' => $this->formatPrice((float)$orderItem->getDiscountAmount()),
//     'item_brand' => $this->getProductAttributeValue($product, $this->config->getBrandAttribute()),
//     'price' => $this->formatPrice((float)$orderItem->getPrice()),
//     'quantity' => $orderItem->getQtyOrdered() * 1
// ]), $categoryNames);
  const router = useRouter()
  const [orderId, setorderId] = useState('')

  const UpdatePaypalOrder = async (pa) => {
    try {
      await axios.get(`${ApiBaseUrl}/paypal/check-payment?paymentId=${pa}`)
    } catch (error) {
      console.log(error)
    }
  }

  useEffect(() => {
    if (!cookie.get('userToken')) {
      cookie.remove('cartId')
    }
    if (router.query.booking_code) {
      setorderId(router.query.booking_code)
    }
    if (router.query.paymentId) {
      UpdatePaypalOrder(router.query.paymentId)
    }
    if (router.query.order_id) {
      setorderId(router.query.order_id)
    }
  }, [router.query])

  return (
    <>
      <Head>
        {!props.adminGaRevenue && <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              dataLayer.push({ ecommerce: null });
              dataLayer.push(${JSON.stringify(obj)});
            `,
          }}
        />}
      </Head>
      <main class="page-content">
        <div class="flora-form-wrapper">
          <div class="flora-full-container">
            <div class="thank-youpage">
              <h2>Thank you</h2>
              <h6>Your Order {orderId && <>({orderId})</>} was Completed Successfully</h6>
              <p>Your order has successfully been placed. We will send you a shipping confirmation email as soon as order ships.</p>
              <div class="page-group-btn">
                {/* <a href="#" class="flora-blank-button">View Order</a> */}
                <a href="/" class="flora-blank-button">Home Page</a>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}

export default Thankyou
