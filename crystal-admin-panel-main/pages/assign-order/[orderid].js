import React, { useEffect, useState } from 'react'
import cookie from 'js-cookie';
import axiosInstance from '@/axiosConfig';
import { useRouter } from 'next/router';
import swal from 'sweetalert';
import Loader from '@/components/loader';
import url from "@/config";
import { Address } from '@/address';


function AssignVendor() {
  const[SubmitLoading, setSubmitLoading] = useState(false);
    const[vendors,setVendors] = useState([]);
    const[loading,setloading] = useState(true);

    const[orderDetails, setOrderDetials] = useState([])
    const router= useRouter();
    const[assignedVendorData, setAssignedVendorData] = useState({});
    const[subTotal, setSubTotal]= useState(0)
    const[pdtVendorArr, setPdtVendorArr] = useState([{}])
    const [cartValueForUser, setCartValueForUser]=useState('')
    useEffect(()=>{
        // getAllVendors();
        if(router.query.orderid){
          getOrderDetails(router.query.orderid)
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

   const getAllVendors= async ()=>{
        axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
        const Vendors = await axiosInstance.post('/admin/vendor/GetAll', {limit:1500})
        setloading(false)
        // setVendors(Vendors.data.data)
        setVendors(Vendors.data.data.filter((i)=>i.status=='Active'))
    }

    const getOrderDetails = async (id) =>{
      // if(!router.query.orderid){
      //   swal("Something went wrong, please contact support team")
      //   return
      // }
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
      let Order=  await axiosInstance.post('/getAllBookingByAdminFi',{ booking_code :id});
      setCartValueForUser(Order.data.data[0].total_payment)
      getAllVendors()
     setOrderDetials(Order.data.data[0])
     let placeditems = []
     let OrderInfo = {...Order.data.data[0]}
     if(Order.data.data.length > 0){
      for(let i of OrderInfo.vendorData){
        for(let pro of i.products){
          placeditems.push(pro.product_id)
        }
      }
     
     let proddss = []
     for(let s of OrderInfo.bookingdetail){
      console.log("333444", OrderInfo)
      if(!placeditems.includes(s.product_id)){
        proddss.push({
          "product_id": s.product_id,
          "product_name": s.product_name,
          "TypeOfProduct": s.TypeOfProduct,
          "variant_name": s.variant_name,
          "vendor_price": s.TypeOfProduct == 'simple' ? s.simpleData.vendor_price : s.configurableData.filter((cc)=>cc.variant_name == s.variant_name)[0].vendor_price ,
           "qty": s.qty,
           "vendor_desc":s.vendor_desc,
           "sku":s?.product_SKUCode,
           "image":s?.product_images?.length > 0 ? s?.product_images[0] : ""        })
      }
     }
     if(proddss.length == 0){
      // swal("All items are placed to vendor for this order")
      swal({
        title: "Success",
        text: "All the items in this order have been assigned to a vendor",
        icon: "success",
        button: "Ok",
        timer:3000
      })
      router.push('/orders')
     }
     let datafor = {
          "order_id": OrderInfo.booking_code,
          "vendor_id": '',
          "products": proddss,
          "vendor_delivery_charges": 0,
          "vendor_total_order_value": 0,
          "vendor_business_name":''

        }
        setAssignedVendorData(datafor)
        setTimeout(() => {
          calculateSubtotal(datafor)
        }, 100);
    }
  }
  let submitOrder =async()=>{
    try {
      // console.log("Total CP", cartValueForUser, "VP", assignedVendorData?.vendor_total_order_value)
      if(assignedVendorData?.vendor_total_order_value > cartValueForUser){
        swal('Oops! Vendor total exceeded the order total')
        return;
  
      }
      setSubmitLoading(true)
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
      // let Order =  await axiosInstance.post('/placeVendorOrder',{vendor_ordering_admin_id:cookie.get('adminID'), booking_id :orderDetails._id, vendorData:[...orderDetails.vendorData,assignedVendorData]});
      let Order =  await axiosInstance.post('/placeVendorOrder',{vendor_ordering_admin_id:cookie.get('adminID'), booking_id :orderDetails._id, vendorData:[assignedVendorData]});
      if(Order.status == 200 || Order.status == 201){
        // swal('Order placed to vendor Successfully')
        swal({
          title: "Success",
          text: "Order has been assigned to a vendor!",
          icon: "success",
          buttons: 'Ok',
          timer:3000
        })
        window.location = "/orders"
        // router.push('/orders')
        // router.reload()
      } else{
      setSubmitLoading(false)
      }
      
    } catch (error) {
      setSubmitLoading(false)
      swal(error?.response?.data?.messages ? error.response.data.messages : "Order has been assigned. Use re-assign")
    }
  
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
  return (
    <>
        <div className="page-content">
        <div className="common-table-wrap">
          {assignedVendorData?.products?.length > 0 && 
          <div className="header-row flora-row-common">
            <div className="heading-left-content">
              <h1>Assign Order to Vendor</h1>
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
                console.log("22224444 ", business_name)
                let deliveryCharges = venn.pinCodes.filter((pp)=>pp.pincode == orderDetails.shipping_address?.pincode)[0][deliveryObj1[orderDetails.deliverySlot]] || deliveryObj[`${orderDetails.deliverySlot}`]
                setAssignedVendorData({...assignedVendorData, vendor_id:e.target.value, vendor_business_name:business_name, vendor_delivery_charges:deliveryCharges ?  deliveryCharges :Number(0), vendor_total_order_value : Number(deliveryCharges) + Number(subTotal)})
                setTimeout(() => {
                  calculateSubtotal({...assignedVendorData, vendor_business_name:business_name,vendor_id:e.target.value, vendor_delivery_charges:deliveryCharges ?  deliveryCharges :Number(0), vendor_total_order_value : Number(deliveryCharges) + Number(subTotal)})
                }, 100);

              }}>
                <option value=''>Select Vendor</option>
                {vendors.filter((ven)=>{
                  if(ven.pinCodes.filter((pin)=>pin.pincode == orderDetails.shipping_address?.pincode).length > 0){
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
                       
                        <div class="view-order-table  assign-top-space flora-page-inner-table bottom-gap table-word-wrap">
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
                                  {/* {console.log("99999999999999", assignedVendorData)} */}
                                  {assignedVendorData?.products?.length > 0 && assignedVendorData.products.map((pro, indd)=>{
                                    // console.log("888888888", pro)
                                    return (

                                     <tr>
                                     <td data-label="Product Name">{pro.product_name}</td>
                                     <td data-label="Product SKU">{pro.sku && (pro.sku)} </td>

                                     <td data-label="Product Variant"> {pro.variant_name? pro.variant_name:'No variant'}</td>

                                     <td data-label="Product Image" className='flora-figure-table'><div><img src={`${url}/upload/${pro.image}`} alt="Product Image" /></div></td>
                                     <td data-label="Price"><input type='number' value={pro.vendor_price} onChange={(e)=>{
                                      let arr = [...assignedVendorData.products]
                                      let obj = {...pro}
                                      obj['vendor_price'] = e.target.value
                                      arr[indd] = obj
                                      setAssignedVendorData({...assignedVendorData, products:arr})
                                       setTimeout(() => {
                                        calculateSubtotal({...assignedVendorData, products:arr})
                                      }, 100);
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
                                                <td>Subtotal</td>
                                                <td> {subTotal}</td>
                                            </tr>
                                            <tr>
                                                <td>Delivery Charges</td>
                                                <td><input type='number' value={assignedVendorData?.vendor_delivery_charges} 
                                      //           onChange={(e)=>{
                                      //             setAssignedVendorData({...assignedVendorData, vendor_delivery_charges: e.target.value,
                                      //               vendor_total_order_value:Number(e.target.value) + Number(subTotal)
                                      //             })
                                      //  setTimeout(() => {
                                      //   calculateSubtotal({...assignedVendorData, vendor_delivery_charges: e.target.value,
                                      //     vendor_total_order_value:Number(e.target.value) + Number(subTotal)
                                      //   })
                                       
                                      // }, 100);


                                      //           }}
                                                
                                                /></td>
                                            </tr>
                                            <tr>
                                                <td>Grand Total</td>
                                                <td> {assignedVendorData?.vendor_total_order_value}</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                <button class="fill-button" disabled={SubmitLoading} onClick={submitOrder}>{SubmitLoading ? "Assigning..." : "Assign Order"}</button>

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