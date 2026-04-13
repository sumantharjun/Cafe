import React, { useEffect, useState } from 'react'
import cookie from 'js-cookie';
import axiosInstance from '@/axiosConfig';
import { useRouter } from 'next/router';
import swal from 'sweetalert';
import Loader from '@/components/loader';
import url from "@/config";
import { Address } from '@/address';


function AssignVendor() {
    const[vendors,setVendors] = useState([]);
    const[orderDetails, setOrderDetials] = useState([])
    const router= useRouter();
    const[assignedVendorData, setAssignedVendorData] = useState({});
    const[subTotal, setSubTotal]= useState(0)
    const[loading, setloading]= useState(false)
    const[cartTotal, setCartTotal] = useState(0)
    const[pdtVendorArr, setPdtVendorArr] = useState([{}])
    useEffect(()=>{
        // getAllVendors();
        if(router.query.orderId){
          getOrderDetails(router.query.orderId)
        }
        // console.log(router.query)
    },[router.query])

  let calculateSubtotal =(data)=>{
    let total = 0
    if(data?.products?.length > 0){
      for(let i of data.products){
        total = total + (i.vendor_price * i.qty)
      }
    }
    // if(data.vendor_delivery_charges){

      setAssignedVendorData({...data, vendor_total_order_value : Number(data.vendor_delivery_charges) + Number(total)})
    // }
    setSubTotal(total)
  }
  let deliveryObj = {
    standardDelivery:75,
    midNightDelivery:200,
    fixedTimeDelivery:150
  }
  let deliveryObj1 = {
    standardDelivery:'deliveryCharges',
    midNightDelivery:'midNightDeliveryCharges',
    fixedTimeDelivery:'fixedTimeDeliveryCharges',
    "Standard Delivery":'deliveryCharges',
    "Midnight Delivery":'midNightDeliveryCharges'
  }
   const getAllVendors= async ()=>{
        axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
        const Vendors = await axiosInstance.post('/admin/vendor/GetAll',{limit:1500})
        // setVendors(Vendors.data.data)
        setVendors(Vendors.data.data.filter((i)=>i.status=='Active'))
    }

    const getOrderDetails = async (id) =>{
      // if(!router.query.orderId){
      //   swal("Something went wrong, please contact support team")
      //   return
      // }
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
      let Order=  await axiosInstance.post('/getAllBookingByAdminFi',{ booking_code :id});
      getAllVendors()
     setOrderDetials(Order.data.data[0])
     setCartTotal(Order.data.data[0].total_payment)

     let OrderInfo = {...Order.data.data[0]}
     if(Order.data.data.length > 0){
      let vendorOrder = OrderInfo.vendorData.filter((cc)=>cc.order_id == router.query.placedorderid)[0]
      let proddss = vendorOrder.products.map((cc)=>{
        return {
          ...cc, image: Order.data.data[0].bookingdetail.filter((ccc)=>ccc.product_id == cc.product_id)[0].product_images[0]
        }
       })
    //  console.log("333333333-old vendor det", vendorOrder.vendor_id.business_name)
     let datafor = {
          "order_id": vendorOrder.order_id,
          "vendor_id": vendorOrder.vendor_id._id,
          "products": proddss,
          "vendor_delivery_charges": vendorOrder.vendor_delivery_charges,
          "vendor_total_order_value": vendorOrder.vendor_total_order_value,
          "vendor_business_name":vendorOrder.vendor_id.business_name,
          "old_vendor_name":vendorOrder.vendor_id.business_name
        }
        setAssignedVendorData(datafor)
        setTimeout(() => {
        calculateSubtotal(datafor)
          
        }, 100);
    }
  }
  let submitOrder =async()=>{
    try{
          // console.log("Checking totals ", " vendor total- ", assignedVendorData?.vendor_total_order_value, " total cart price --", cartTotal)
    if(assignedVendorData?.vendor_total_order_value > cartTotal){
      swal('Oops! Vendor total exceeded the order total')
      return

    }
          axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    let Order =  await axiosInstance.post('/updateOrderToVendor',{vendor_ordering_admin_id:cookie.get('adminID'), order_id :assignedVendorData.order_id, vendorData:assignedVendorData, totalCartPrice:cartTotal});
    if(Order.status == 200 || Order.status == 201){
      swal('Order updated Successfully')
      // if(router.query.redirect){
      //   window.location = router.query.redirect
      // }else {
      // window.location = '/orders'
      // }
      router.push('/orders')
      // router.reload()
    }
  }
  catch(error){
    swal(error?.response?.data?.messages ? error.response.data.messages : "Order could not be re-assigned")

  }
  
  }

  return (
    <>
        <div className="page-content">
        <div className="common-table-wrap">
          {assignedVendorData?.products?.length > 0 && 
          <div className="header-row flora-row-common">
            <div className="heading-left-content">
              <h1>Edit Vendor Order</h1>
            </div>
            <div className="heading-right-content">
        <button className="fill-button" onClick={()=>router.back()}>Back</button>
      </div>
            {loading ? <Loader/> : <>
            <div className="flora-one-col bottom-gap assign-vendor-select">
            <label className='bold-text-color'>Available Vendors on order pincode</label>
              <select value={assignedVendorData.vendor_id} onChange={(e)=>{
                let venn = vendors.filter((vv)=>vv._id == e.target.value)[0]
                let business_name=venn.business_name
                // console.log("2222444", business_name)
                let deliveryCharges = venn.pinCodes.filter((pp)=>pp.pincode == orderDetails.shipping_address?.pincode)[0][deliveryObj1[orderDetails.deliverySlot]] || deliveryObj[`${orderDetails.deliverySlot}`]
                setAssignedVendorData({...assignedVendorData, vendor_id:e.target.value,vendor_business_name:venn.business_name, vendor_delivery_charges:deliveryCharges ?  deliveryCharges :Number(0), vendor_total_order_value : Number(deliveryCharges) + Number(subTotal)})
                setTimeout(()=>{

                calculateSubtotal({...assignedVendorData, vendor_id:e.target.value,vendor_business_name:venn.business_name, vendor_delivery_charges:deliveryCharges ?  deliveryCharges :Number(0), vendor_total_order_value : Number(deliveryCharges) + Number(subTotal)})
              },100)

              }}>
                <option value=''>Select Vendor</option>
                {vendors.filter((ven)=>{
                  if(ven.pinCodes.filter((pin)=>pin.pincode == orderDetails.shipping_address?.pincode)?.length > 0){
                    return true
                  } else {
                    return false
                  }
                }).map((ven)=><option value={ven._id}>{ven.business_name}</option>)}
              </select>
</div>
<div className="flora-view grey-heading-box">
                    {/* <h5 class="bottom-gap bold-text-color">Vendor Details</h5> */}
                    <div class="view-vendor-single-list assign-order-wrp">
                        {/* <div class="flora-row-common">
                            <div class="flora-row-common flora-third-col view-txt-list">
                                <div class="view-heading-bold ">Vendor Name</div>
                                <div class="view-heading-light">Saurabh</div>
                            </div>
                            <div class="flora-row-common flora-third-col view-txt-list">
                                <div class="view-heading-bold">Vendor Phone</div>
                                <div class="view-heading-light">981122000200</div>
                            </div>
                            <div class="flora-row-common flora-third-col view-txt-list">
                                <div class="view-heading-bold">Vendor Email</div>
                                <div class="view-heading-light"><a href="mailto:saurabh@gmail.com">saurabh@gmail.com</a></div>
                            </div>
                        </div> */}
                        <div class="view-order-table view-vendor-data-table assign-top-space flora-page-inner-table bottom-gap reassign-box table-word-wrap">
                            <table cellPadding="0" cellSpacing="0" width="100%">
                                <thead>
                                <tr>
                                    <th scope="col">Product Name </th>
                                    <th scope="col">Product SKU </th>
                                    <th scope="col">Product Variant </th>
                                    <th scope="col">Product Image </th>
                                    <th scope="col">Price </th>
                                    <th scope="col">Quantity </th>
                                    <th scope="col">Total </th>
                                
                                </tr>
                                </thead>
                                <tbody>
                                  {assignedVendorData?.products?.length > 0 && assignedVendorData.products.map((pro, indd)=>{
                                    // console.log("777777", pro)
                                    return (

                                     <tr>
                                     <td data-label="Product Name">{pro.product_name} {pro.variant_name}</td>
                                     <td data-label="Product SKU">{pro.                  product_SKUCode && (pro.product_SKUCode)} </td>

<td data-label="Product Variant"> {pro.variant_name? pro.variant_name:'No variant'}</td>

<td data-label="Product Image" className='flora-figure-table'><div><img src={`${url}/upload/${pro.image}`} alt="Product Image" /></div></td>


                                     <td data-label="Price"><input type='number' value={pro.vendor_price} onChange={(e)=>{
                                      let arr = [...assignedVendorData.products]
                                      let obj = {...pro}
                                      obj['vendor_price'] = e.target.value
                                      arr[indd] = obj
                                      setAssignedVendorData({...assignedVendorData, products:arr})
                                       setTimeout(()=>{

                                      calculateSubtotal({...assignedVendorData, products:arr})
                                    },100)

                                     }}/></td>
                                     <td data-label="Quantity">{pro.qty}</td>
                                     <td data-label="Total Charges">{pro.vendor_price * pro.qty}</td>
                                 </tr>
                                    )

                                  })}
                               
                              
                                
                                </tbody>
                            </table>
                        </div>
                        <div className="view-vendor-orderstatus flora-row-common assign-remove-border">
                            <div className="flora-half-col">
                                <div className="vendro-pro-status">
                                Shipping Address:-  <Address address={orderDetails.shipping_address}/>
                                </div>
                            </div>
                            <div className="flora-half-col">
                                <div class="vendor-data-summary assign-vendor-summary">
                                    <table>
                                        <tbody>
                                            <tr>
                                                <th scope="col">Subtotal</th>
                                                <td data-label="Subtotal"> {subTotal}</td>
                                            </tr>
                                            <tr>
                                                <th scope="col">Delivery Charges</th>
                                                <td data-label="Delivery Charges">
                                                <input type='number' value={assignedVendorData?.vendor_delivery_charges} 
                                                // onChange={(e)=>{
                                                //   setAssignedVendorData({...assignedVendorData, vendor_delivery_charges: e.target.value,
                                                //     vendor_total_order_value:Number(e.target.value) + Number(subTotal)
                                                //   })
                                                //   setTimeout(()=>{

                                                //   calculateSubtotal({...assignedVendorData, vendor_delivery_charges: e.target.value,
                                                //     vendor_total_order_value:Number(e.target.value) + Number(subTotal)
                                                //   })
                                                // },100)

                                                // }}
                                                />
                                                </td>
                                            </tr>
                                            <tr>
                                                <th scope="col">Grand Total</th>
                                                <td data-label="Grand Total"> {assignedVendorData?.vendor_total_order_value}</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                <button class="fill-button" onClick={submitOrder}>Update Order</button>

                        </div>
                    </div>
                </div>
            </>}

          </div>}
          </div>
          </div>
          <footer><p>Made with  by Tech9logy Creators</p></footer>
   </>
  )
}

export default AssignVendor;