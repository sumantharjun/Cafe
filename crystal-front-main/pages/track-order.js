import Head from 'next/head'
import { useRouter } from 'next/router'
import React, { useEffect, useState } from 'react'
import cookie from 'js-cookie';
import axiosInstance from '@/axiosConfig';
import swal from "sweetalert";
import Moment from 'react-moment';
import moment from 'moment-timezone';
import url from "@/config";
import { Address } from '../address';
import OrderStatusTimeline from '../src/components/OrderStatusTimeline';
import LiveMapTracking from '../src/components/LiveMapTracking';


export default function TrackOrder() {
    const router= useRouter();
    const[orderId, setOrderId]= useState();
    const[email, setEmail] = useState('');
    const [error, setError]= useState('');
    const[orderDetail, setOrderDetail]= useState('')
    const[resultsFound, setResultsFound] = useState(false)
    useEffect(()=>{
        // console.log("4444444", router.query)
        if(router?.query?.orderId){
            setOrderId(router.query?.orderId)
        }
    },[router.query])

useEffect(async ()=>{
    if(cookie.get("userToken")){

        let res=await usersGetOne(cookie.get("userToken"))
    console.log("$%$%$%$%", res.data.data[0].email)
    setEmail(res.data.data[0].email)
    }
},[])


const usersGetOne = async(token)=>{
    try {
        axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        let response = await axiosInstance.get("/usersGetOne")
        // console.log(response)
        // if(response?.data?.data[0]?.magento_customer_id){

        //   localStorage.setItem('magento_customer_id', response?.data?.data[0]?.magento_customer_id)
        // }
        return response
    } catch (error) {
        // console.log(error)
    }
   
}
    const handleTracking= async ()=>{
        try{
if(!orderId && !email){
setError('You have not filled the required fields')
}
           else if(orderId && email){
                axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
                let res= await axiosInstance.post('/bookings/trackOrder',{email: email,
                orderId:orderId});
                // console.log("444444", res.data.data)
               setResultsFound(true)
               setOrderDetail(res.data.data)               

            }
           else if(!orderId){
                setError('Order Id is required')
                setTimeout(()=>setError(''),3000)
            }
            else if(!email){
              setError('Email is required')
              setTimeout(()=>setError(''),3000)
            }
           
            else{
                setError('Oops! You seem to have missed a required field.')
                setTimeout(()=>setError(''),3000)
            }
        }
        catch(err){
            swal({
                title:'Oops',
                text:err?.response?.data?.data,
                button:'Ok',
                timer:2000
            })
        }
    }
  return(
    <main className='page-content'>
        <div className='flora-form-wrapper track-wrap-form order-top-track-box'>
    <div className="flora-full-container">
        {
            !resultsFound &&
        <div className="flora-form">
            <h2>Track Order</h2>
            <form>
                <div className="form-group">
                    <label class="product-small-heading">Order Id*</label>
                    <input type="text" class="form-control" name="order" required value={orderId} onChange={(e)=>setOrderId(e.target.value)}/>
                </div>
                <div className="form-group">
                    <label class="product-small-heading">Email Id*</label>
                    <input type="text" class="form-control" name="email" required value={email} onChange={(e)=>setEmail(e.target.value)}/>
                </div>
                <div className="form-group">
                <button type="button" class="flora-bright-button" onClick={handleTracking}>Track Order</button>
                </div>
            </form>
            {error && <p>{error}</p>}
        </div>
        }
        {
            resultsFound &&
        <div className='order-track-result '>
            <div className='flora-row'>
                <h4><strong>Order </strong>{router.query.orderId}</h4>
            </div>

            {/* Order Status Timeline */}
            <OrderStatusTimeline
                orderStatus={orderDetail.BookingStatusByAdmin}
                deliveryDate={orderDetail.DeliveryDate}
                orderedDate={orderDetail.created_at}
            />

            {/* Live Map Tracking */}
            <LiveMapTracking orderId={orderDetail._id} />

            <div className='flora-row'>
                <div className='flora-half-col order-tracker-left'>
                    <div className='track-product-box'>
                        <h3 style={{marginBottom: '16px', fontSize: '18px', fontWeight: '700'}}><i className="fa-solid fa-box" style={{marginRight: '10px', color: 'var(--brand-brown)'}}></i> Order Items</h3>
                        <table cellpadding="0" cellspacing="0" width="100%">
                            <tbody>
                                {
                                    orderDetail.bookingdetail.map((o)=>{
                                     
                                        return(

<tr>
                                   
                                     {
    (Array.isArray(o?.simpleData.images) && o?.simpleData.images.length >0) ?
                                        <td data-label="Product Image"  className="grey-table-small-picture" ><div className="cart-fig" ><img src={`${url}/upload/${o?.simpleData.images[0]}`} alt="Product Image" /></div></td>
                                        :
                                        o?.configurableData? <td className="grey-table-small-picture" ><div className="cart-fig" ><img src={`${url}/upload/${o?.configurableData[0]?.images[0]}`} alt="Product Image" /></div></td>
                                        :

                                        <td>No image </td>
}
                                    <td>
                                        <div className="cart-product-name">
                                            <h6>{o.product_name}</h6>
                                            <p className="flora-prime-text-color">₹  {o.price}</p>
                                        </div>
                                    </td>
                                    {
                                        o.willBeDeliveredBy !=='TBDBCV' ?
                                   <td>
                                        <div className='arriving-product'>
                                            <p>Arriving on</p>
                                            <h4> {moment(orderDetail.DeliveryDate).tz('Asia/Kolkata').format('DD-MM-YYYY')}</h4>
                                        </div>
                                    </td>:
                                    <td></td>
                                    }
                                    <td>
                                        <div className='arriving-product'>
                                            <p>Status</p>
                                            <h4> {
                      (() => {
                        const matchingStatus = orderDetail.vendorData.reduce((acc, vendor) => {
                            const matchingProduct = vendor.products.find(product => product.product_id === o.product_id);
                
                            return matchingProduct
                                ? (matchingProduct.status 
                                    ? (vendor.status === 'Dispatched' || vendor.status === 'Partially Dispatched') 
                                        ? matchingProduct.status 
                                        : acc 
                                    : (vendor.status === 'Dispatched' || vendor.status === 'Partially Dispatched') 
                                        ? 'Yet to be Dispatched' 
                                        : acc) 
                                : acc;
                        }, orderDetail.BookingStatusByAdmin);

                            const bookingStatuses = ['To be forwarded', 'Unacknowledged', 'Acknowledged', 'Forwarded'];
                            return bookingStatuses.includes(matchingStatus) ? 'Order Confirmed' : matchingStatus;
                        })()
                    }</h4>
                                           
                                        </div>
                                    </td>
                                   
                                    {/* <td>
                                        <div className='arriving-product'>
                                            <p>Delivery Date</p>
                                            <h4>30<sup>th</sup> Nov 2023</h4>
                                        </div>
                                    </td> */}
                                   
                                </tr>
                                        )
                                    })
                                }
                              

                               
                            </tbody>
                        </table>
                    </div>
                </div>
                <div className='flora-half-col order-tracker-right'>
                    <div className='track-ordr-addrss'>
                        <h3><i className="fa-solid fa-location-dot"></i> Delivery Address</h3>
                        <Address address={orderDetail.shipping_address}/>
                    </div>
                </div>
            </div>
            <hr></hr>
            {/* <div className='track-product-status'>
                                            <h3><i class="fa-solid fa-truck"></i> <Moment format='DD-MM-YYYY'>{orderDetail.DeliveryDate}</Moment></h3>
                                            <p>Your Order's Status is {(orderDetail.BookingStatusByAdmin=='To be forwarded'|| orderDetail.BookingStatusByAdmin=='Unacknowledged' || orderDetail.BookingStatusByAdmin =='Acknowledged' || orderDetail.BookingStatusByAdmin=='Forwarded')? 'Order Confirmed' :orderDetail.BookingStatusByAdmin} </p>
             </div> */}
        </div>
        }
    </div>
    </div>
    </main>
  )

} 