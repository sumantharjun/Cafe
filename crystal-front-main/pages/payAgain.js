import Head from 'next/head'
import React, { useEffect, useState } from 'react'
import axiosInstance from "@/axiosConfig";
import { useRouter } from 'next/router';
import Cookies from 'js-cookie';



function PayAgain(props) {
	const [Page, setPage] = useState(props.data)
    const router = useRouter()
    let callApi = async ()=>{
      if(router.query.orderId){
        let getOrderDetail= await axiosInstance.post('/bookings/getOne',{id:router.query.orderId})
        console.log("77777", getOrderDetail)
        if(new Date(getOrderDetail.data.data.createDate).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })!=new Date().toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })){
          // if(true){
          if(Cookies.get('cartId') && Cookies.get('userToken')){
            // let cartId=Cookies.get('cartId')
            // let bookingCode= getOrderDetail?.data?.data?.booking_code
            // axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${Cookies.get('userToken')}`;
            // let res=  await axiosInstance.post('/user/reorder',{order_id:bookingCode,cartId:cartId})
            // if(res.status==200){
            //   window.location='/checkout'
            // }
            window.location='/checkout'
          }else{
            let cartId=getOrderDetail.data.data?.addToCartID
            Cookies.set('cartId', cartId)
            window.location='/checkout'
          }
        }
        else{
          // let Response = await axiosInstance.get(`/admin/pincodeSetting/one`);
          // let currentDateInKolkata = new Date(new Date(Response.data.data.currentDate).toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
                    
          // let hours = currentDateInKolkata.getHours(); 
          // let minutes = currentDateInKolkata.getMinutes();
          
          // let formattedHours = hours.toString().padStart(2, '0');
          // let formattedMinutes = minutes.toString().padStart(2, '0');
          
          // let currentIndianTime = `${formattedHours}:${formattedMinutes}`;
         
          
        
          // let currentDateString = `${currentDateInKolkata.getFullYear()}-${(currentDateInKolkata.getMonth() + 1).toString().padStart(2, '0')}-${currentDateInKolkata.getDate().toString().padStart(2, '0')}T${currentIndianTime}:00`;
          // let currentDate = new Date(currentDateString);
         
          
          // if(Response.data.data.sameDayCutOffTime) {
          //     let sameDayCutOffTimeString = `${currentDateInKolkata.getFullYear()}-${(currentDateInKolkata.getMonth() + 1).toString().padStart(2, '0')}-${currentDateInKolkata.getDate().toString().padStart(2, '0')}T${Response.data.data.sameDayCutOffTime}:00`;
          //     let sameDayCutOffTime = new Date(sameDayCutOffTimeString);
          
          //     if(sameDayCutOffTime < currentDate) {
               
          //       let cartId=getOrderDetail.data.data?.addToCartID
          //       Cookies.set('cartId', cartId)
          //         window.location = '/checkout';
          //     } else {
        //           InitiateRazorpayPayment(router.query.orderId);
        //       }
        //   }
          
        
        // else{
          InitiateRazorpayPayment(router.query.orderId)
        // }
      
        }
      }
    }
    useEffect(()=>{
      callApi()
    },[router.query])
    const InitiateRazorpayPayment = async (orderId) => {
        try {
            let options = {
                key: 'rzp_live_VNXYSvQTfkKI9M',
                // amount: parseFloat(router.query.prices.grand_total) * 100, // 2000 paise = INR 20, amount in paisa
                name: router.query.userName,
                description: "Purchase Description",
                order_id: orderId,
                handler: async (response) => {
                    let UpdateOrder = await axiosInstance.post('/updateRazorpayPaymentStatus',{razorpay_orderid:orderId,payment : "Complete",repay:true})
                    if(UpdateOrder.status == 200 || UpdateOrder.status == 201){
                        // router.push('/thankyou')
                        window.location = `/checkout/onepage/success?booking_code=${UpdateOrder.data?.bookingCode ? UpdateOrder.data?.bookingCode : ""}`
    
                        // swal("Your orders is placed successfully")
                    }
                  
                },
                modal: {
                  ondismiss: async(e) => {
                    window.location = '/'
                },
                },
                prefill: {
                  name: router.query.userName,
                  email: router.query.userEmail,
                  contact: router.query.userMobile,
                },
              };
              const razorpay = new window.Razorpay(options);
              razorpay.open();
         
        } catch (error) {
          console.error('Error initiating payment:', error);
        }
      };
    
  return (
    <>
    <Head>
    <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
    </Head>
    </>
 
  )
}

export default  PayAgain