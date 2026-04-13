import { useEffect, useState } from "react"
import cookie from 'js-cookie';
import { useRouter } from "next/router";
import axiosInstance from "@/axiosConfig";
import { parse } from 'cookie';
import Loader from "@/components/loader";
import { Modal } from "react-bootstrap";
import Moment from "react-moment";
import url from "@/config";
import swal from "sweetalert";
import { Address } from "@/address";
import Link from "next/link";
// export const getServerSideProps=async(context)=>{
//   try {
//     const cookies = parse(context.req.headers.cookie || '');
//     axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookies.adminToken}`;
//     const getOrders = await axiosInstance.post('/vendor/Dashboard');
//     const DashBoardPerformanceData= await  axiosInstance.post('vendor/DashboardPerformance')

//     return{  
//                      props:{Order:getOrders.data,
//                       DashBoardPerformanceData:DashBoardPerformanceData.data
//                     },
//             }
//   } catch (error) {
//     console.log(error,"uuuuuuuuuuuuuuuuuuuuuuuuuuu")
//     return {
//       redirect: {
//         destination: '/admin-login', // The route you want to navigate to
//         permanent: false, // Set this to true if the redirection is permanent
//       },
//     };
//   }
// }
export default function Home(props) {
 
const router = useRouter()
const[orderDetails, setOrderDetails] = useState([])
const [ActiveTab, setActiveTab]= useState("customer-info")
const[comment, setComment] = useState('')
const[NotifyUser, setNotifyUser] = useState(false)
const [selectedImage, setSelectedImage] = useState(null);
const handleClose = () => setShow(false);
const [show, setShow] = useState(false);
const[docId, setDocId] = useState('')
const[permissions, setPermissions] = useState(cookie.get('permissions'));
const handleShow = (image) => {
    setSelectedImage(image);
    setShow(true)
  }

const updateBulkStatus = async (status)=>{
 
  // if(status =='Out For Delivery' || status=='Delivered'){
    if(status !='Acknowledged'){

    swal({
      text:'Do you want to notify the user?',
      buttons: ["No", 'Yes'],
    }).then(async(result)=>{
      if(result){
        axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
        const response =  await axiosInstance.post('/bookings/BulkStatusUpdateByAdminV2',{booking_ids:[orderDetails[0]._id], status:status,notifyUser:true})
        swal("Order status updated")
        router.push('/orders')
      }
      else{
        axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
        const response =  await axiosInstance.post('/bookings/BulkStatusUpdateByAdminV2',{booking_ids:[orderDetails[0]._id], status:status,notifyUser:false})
        swal("Order status updated")
        router.push('/orders')
      }
    })
  }
   else{
    console.log("yes")
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const response =  await axiosInstance.post('/bookings/BulkStatusUpdateByAdminV2',{booking_ids:[orderDetails[0]._id], status:status,notifyUser:true})
    swal("Order status updated")
    router.push('/orders')
   }
    
  }

  
  useEffect(()=>{
    if(!cookie.get('adminToken')){
      router.push('/admin-login')
    }
  })
//   useEffect(()=>{
//     getOrderDetails()
//   },[])

  useEffect(()=>{
    if(router.query.orderId){
        getOrderDetails(router.query.orderId)
    }
      },[router.query])
 
  const getOrderDetails = async (id) =>{
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    let Order=  await axiosInstance.post('/getAllBookingByAdminFi',{ booking_code :id});
    //  console.log("1111111111 ", Order)
     setDocId(Order.data.data[0]._id)
   setOrderDetails(Order.data.data)
  }
  const AddComment = async () =>{
    if(!comment){
        swal("Enter some text to continue")
        return
    }
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    let Order=  await axiosInstance.post('/bookings/addComments',{ id :orderDetails[0]._id, comment:comment,notifyUser:NotifyUser});
    setComment('')
    
    getOrderDetails(router.query.orderId)
  }
  let messageTemplate = (text, from) => `
  <style>
 @import url('https://fonts.googleapis.com/css2?family=Dancing+Script&display=swap');
 @page {
  size: auto;
  margin: 0mm; /* Set margins to 0 to remove default margins */
}
   body {
      font-family: 'Dancing Script', cursive;
    }
</style>
<table cellPadding="0" cellSpacing="0" align="center" style="width:600px;">
<tbody>
  <tr>
    <td style="width:350px; padding-top:40px; display:table-cell;">
      <table cellPadding="0" cellSpacing="0" width="100%">
        <tbody>
          <tr>  
            <td>&nbsp;</td>
          </tr>
        </tbody>
      </table>
    </td>
    <td style="width:250px; margin:0px;font-weight:bolder;font-style:italic; font-size:14px; text-align:center; padding:30px 70px 20px 50px; font-size:16px;line-height:24px; color:#565656; box-sizing:border-box; display:table-cell;">
      <table cellPadding="0" cellSpacing="0" width="100%">
        <tbody>
          <tr>
            <td style="text-align:center; font-size:16px;line-height:24px;color:#565656;">${text}</td>
          </tr>
          <tr>
            <td style="text-align:center;  padding:20px 0px 20px 0px;">
              <h4 style="margin:0px;font-weight:bolder;font-style:italic; text-align:center; font-size:16px;line-height:24px;color:#565656;">From,<br/> ${from}</h4>
            </td>
        </tr>
        </tbody>
      </table>
        
      </td>
  </tr>
  
</tbody>
</table>
`;

const handleMessagePrint = (text, from) => {
  const printWindow = window.open('', '_blank');
  printWindow.document.title = 'Print Message';

  const templateContent = document.createElement('div');
  templateContent.innerHTML = messageTemplate(text, from);
  printWindow.document.body.appendChild(templateContent);

  
    setTimeout(() => {
     
      printWindow.print();
      printWindow.close();
    }, 500); // small delay to ensure font is loaded
  
};


  //FUnction to download order invoice
const downloadInvoice = async (id)=>{
  // console.log("222", id)
  try {
      let response = await axiosInstance.get("/downloadInvoice", {
          params: { id: id },
          responseType: 'blob'
      });
      // console.log("333", response.data)      
        if (response && response.data) {
        const blob = new Blob([response.data], { type: 'application/pdf'});
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = "Invoice.pdf";
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        swal({
          title: "Invoice downloaded, successfully",
          text: "Check the downloads folder",
          icon: "success",
          timer:3000
        })
      } else {
        swal("No Pdf found");
      }
    } catch (error) {
      console.error('Error downloading invoice', error);
     
      swal({
        title: "Error",
        text: "Something went wrong",// Display the specific error message
        icon: "warning",
        dangerMode: true,
        timer:3000
      });
    }
  
 
 
}

const markDeliveredVendorWise = async (ven)=>{
  try {
    let objj = {
      order_id:ven.order_id,
      vendor_id:ven.vendor_id,
      Products:ven.products.map((cc)=>{
        return { ...cc, status:"Delivered"
        }
      })
    }
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    let Order=  await axiosInstance.post('/admin/markdeliveredbyvendor',objj);
    swal("Marked Delivered Successfully")
    router.reload()
  } catch (error) {
    console.log(error)
    swal("Something went Wrong")
  }
}
  
  return (
    <>
        <div className="page-content">
        <div className="common-table-wrap">
          <div className="header-row flora-row-common">
            <div className="heading-left-content">
              {/* <h1>Admin Dashboard</h1> */}
            </div>
            <div class="heading-right-content">
                
            <select onChange={(e)=>{
                if(e.target.value){
                  updateBulkStatus(e.target.value)
                }
              }}>
                <option value=''>Update Status</option>
                <option value='Acknowledged'>Acknowledged</option>
                {/* <option value='To be forwarded'>To be forwarded	</option> */}
                {/* <option value='Forwarded'>Forwarded</option> */}
                <option value='Out For Delivery'>Out For Delivery</option>
                <option value='Delivered'>Delivered</option>
                <option value='Hold'>Hold</option>
                <option value='Refund'>Refund</option>
                <option value='Hold CL'>Hold CL</option>


              </select>
              
              <button class="fill-button flora-left-gap" onClick={()=>downloadInvoice(docId)}>Download Invoice</button>
              <button class="fill-button flora-left-gap" onClick={()=>router.back()}>Back</button>
           
            </div>
          </div>
          
          {
            orderDetails.length> 0 ? 
             orderDetails.map((cur)=>{
              // setDocId(cur._id)
                let cartSubTotalWIthGst=cur.totalCartPrice+(cur.adminDiscount?cur.adminDiscount:cur.discountAmount?cur.discountAmount:0)
                 let netPayable=cur.totalCartPrice-(cur.adminDiscount?cur.adminDiscount:cur.discountAmount?cur.discountAmount:0)+cur.deliveryCharges+(cur.additionalCharges && cur.additionalCharges)
                return(
<div className="view-page-content">
   
<div className="flora-view grey-heading-box edit-veiw-order">
                <h5 class="bottom-gap bold-text-color">Account Information</h5>
                <div className="flora-row-common view-col-box-wr-3-col">
                    <div className="flora-third-col  view-txt-list">
                        <div class="view-heading-bold ">Customer Name</div>
                        <div class="view-heading-light">{cur.userName}</div>
                    </div>
                    <div className="flora-third-col  view-txt-list">
                        <div class="view-heading-bold">Email</div>
                        <div class="view-heading-light"><a href={`mailto:${cur.userEmail}`}>{cur.userEmail}</a></div>
                    </div>

                    <div className="flora-third-col  view-txt-list">
                        <div class="view-heading-bold">Phone</div>
                        <div class="view-heading-light">{cur.userMobile}</div>
                    </div>

                   
                    <div className="flora-third-col  view-txt-list">
                        <div class="view-heading-bold">Customer Group</div>
                        <div class="view-heading-light">{cur?.user_id?.user_type}</div>
                       
                    </div>
                    <div className="flora-third-col  view-txt-list">
                         <div class="view-heading-bold">Customer Type</div>
                        <div class="view-heading-light">{cur.user_id?.version}</div>
                      
                    </div>

                    
                   
                </div>
               
              
             
            </div>

            <div className="flora-view grey-heading-box edit-veiw-order">
              <div className="flora-row-common od-detail">
                <h5 class="bottom-gap bold-text-color">Order Details <span>({cur.booking_code})</span></h5>
                <button class="fill-button flora-left-gap" >            <Link className="text-underline" href={`/add-order/?bookingCode=${cur.booking_code}`} passHref>
  Re-order
</Link></button></div>
                <div className="flora-row-common bottom-gap view-col-box-wr-3-col">
                    <div className="flora-third-col view-txt-list">
                        <div class="view-heading-bold ">Order Date & Time</div>
                        <div class="view-heading-light"><Moment format="DD/MM/YYYY HH:mm:ss">{cur?.createDate}</Moment></div>
                    </div>
                    <div className="flora-third-col view-txt-list">
                        <div class="view-heading-bold">Delivery Date</div>
                        <div class="view-heading-light"><Moment format="DD/MM/YYYY">{cur?.DeliveryDate}</Moment></div>
                        {
                        cur.deliverySlot=='fixedTimeDelivery' &&
                        <div class="view-heading-light">{cur.DeliveryTime}</div>
                     }
                        
                    
                    </div>
                    {
                        cur.deliverySlot=='Fixed Time Delivery' &&
                    <div className="flora-third-col view-txt-list">
                        <div class="view-heading-bold">Delivery Time</div>
                        <div class="view-heading-light">{cur.DeliveryTime}</div>
                       
                    </div>
                    }
                    <div className="flora-third-col view-txt-list">
                         <div class="view-heading-bold">Purchased From</div>
                        <div class="view-heading-light">Main Website</div>
                      
                    </div>
                    <div className="flora-third-col view-txt-list">
                         <div class="view-heading-bold">Placed From IP</div>
                        <div class="view-heading-light">{cur?.userIP && cur?.userIP} {cur?.userCountry && '(' +cur?.userCountry + ')'} </div>
                    
                    </div>
                   
                    <div className="flora-third-col  view-txt-list">
                        <div class="view-heading-bold">Order Status</div>
                        <div class="view-heading-light">{cur.BookingStatusByAdmin}</div>
                        {(cur.BookingStatusByAdmin=='Accepted' || cur.BookingStatusByAdmin=='To be forwarded')  && <button className='fill-button' onClick={()=>router.push(`/assign-order/${cur?.booking_code}?orderid=${cur?.booking_code}`)}>Assign Vendor</button>}
                        {( cur.BookingStatusByAdmin=='Hold' && cur.vendorData.length == 0)  && <button className='fill-button' onClick={()=>router.push(`/assign-order/${cur?.booking_code}?orderid=${cur?.booking_code}`)}>Assign Vendor</button>}
                       
                    </div>
                    <div className="flora-third-col view-txt-list">
                    <div class="view-heading-bold">Message</div>
                    <div className="view-heading-light">
  {(cur.message_on_letter && cur.message_on_letter != 'null' &&  cur.message_on_cake && cur.message_on_cake != 'null') ? (
    <>
      <div>Cake Message: {cur.message_on_cake}</div>
      <div>Letter Message: {cur.message_on_letter}</div>
      <div>{cur.senderName ? `From: ${cur.senderName}` : ''}</div>
    </>
  ) : (cur.message_on_letter && cur.message_on_letter != 'null') ? (
    <>
      <div>Letter Message: {cur.message_on_letter}</div>
      <div>{cur.senderName ? `From: ${cur.senderName}` : ''}</div>
    </>
  ) : (cur.message_on_cake && cur.message_on_cake != 'null') ? (
    <>
      <div>Cake Message: {cur.message_on_cake}</div>
      <div>{cur.senderName ? `From: ${cur.senderName}` : ''}</div>
    </>
  ) : (
    'No message found'
  )}
  {(cur.message_on_letter && cur.message_on_letter != 'null' ) && <button className="fill-button" onClick={(e)=>{
                      e.preventDefault()
                      handleMessagePrint(cur.message_on_letter, cur.senderName)

                    }}  >Print Message</button> }<br/>
</div>




                      
                    </div>
                    
                       
                    <div className="flora-third-col view-txt-list">
                        <div class="view-heading-bold">Special Instruction</div>
                       { cur.delivery_instructions ?
                        <div class="view-heading-light">{cur.delivery_instructions}</div>
                       :
                       <div class="view-heading-light">No instruction found</div>
                      }
                    </div>

                    <div className="flora-third-col view-txt-list">
                        <div class="view-heading-bold">Occasion </div>
                     
                        <div class="view-heading-light">{cur.occasion}</div>
                     
                      
                    </div>
                </div>
                <hr></hr>
                <div class="flora-row-common">
                    <div className="flora-half-col">
                        <h5 class="bottom-gap bold-text-color">Billing Address</h5>
                    
                   <Address address={cur.billing_address}/>
                    </div>
                    <div className="flora-half-col">
                        <h5 class="bottom-gap bold-text-color">Shipping Address</h5>
                       
                        <Address address={cur?.shipping_address}/>
                    </div>

                </div>
<hr></hr>
                <div class="view-order-table view-order-layout view-vendor-data-table vender-view-table order-view-inner-table">
                                      <table cellPadding="0" cellSpacing="0" width="100%">
                                          <thead>
                                          <tr>
                                              <th scope="col">Product Name </th>
                                              <th scope="col">Product SKU </th>
                                              <th scope="col">Product Image </th>
                                              <th scope="col">Product Status</th>
                                              <th scope="col">AWB</th>
                                              <th scope="col">Price </th>
                                              <th scope="col">Quantity </th>
                                              <th scope="col">Total Amount </th>
                                          
                                          </tr>
                                          </thead>
                                          <tbody>
                                          {
                                            cur.bookingdetail.length >0 && cur.bookingdetail.map((i)=>{
                                                // console.log("33333333", i)
                                              return(

                                              <tr>
                                              <td data-label="Product Name" >  {i.product_name} {i?.variant_name ?`(${i?.variant_name.split('__')[1]} ${i?.variant_name.split('__')[3]})` :""}</td>
                                              <td data-label="Product SKU">{i.product_SKUCode}</td>
                                              {
    (Array.isArray(i?.simpleData.images) && i?.simpleData.images.length >0) ?
                                        <td data-label="Product Image"  className="grey-table-small-picture" ><div onClick={()=>handleShow(i?.simpleData.images[0])}><img src={`${url}/upload/${i?.simpleData.images[0]}`} alt="Product Image" /></div></td>
                                        :
                                        i?.configurableData? <td className="grey-table-small-picture" ><div onClick={()=>handleShow(i?.configurableData[0]?.images[0])}><img src={`${url}/upload/${i?.configurableData[0]?.images[0]}`} alt="Product Image" /></div></td>
                                        :

                                        <td>No image </td>
}
<Modal className="order-detail-view-modal" show={show} autoFocus onHide={handleClose}>
  {selectedImage && <img height="400px" src={`${url}/upload/${selectedImage}`}></img>}
</Modal>
                                        
<td>
                                       
                                        
                                          {
                      (() => {
                        const matchingStatus = cur.vendorData.reduce((acc, vendor,idx) => {
                         
                            const matchingProduct = vendor.products.find(product => product.product_id === i.product_id);
                
                            return matchingProduct
                                ? (matchingProduct.status 
                                    ? (vendor.status === 'Dispatched' || vendor.status === 'Partially Dispatched') 
                                        ? matchingProduct.status 
                                        : vendor.status 
                                    : (vendor.status === 'Dispatched' || vendor.status === 'Partially Dispatched') 
                                        ? 'Yet to be Dispatched' 
                                        : vendor.status ) 
                                : acc;
                        }, cur.BookingStatusByAdmin);

                            // const bookingStatuses = ['To be forwarded', 'Unacknowledged', 'Acknowledged', 'Forwarded'];
                            // return bookingStatuses.includes(matchingStatus) ? 'Order Confirmed' : matchingStatus;
                            return matchingStatus
                        })()
                    }
                                    
                                    </td>              
                                    <td data-label="AWB">{cur?.vendorData.map((i)=>{return(<><p>{i.products.map((p)=>(<p> {p.AWB}</p>))}<br/></p></>)}) }</td>
                                              <td data-label="Price">₹ {i?.price}</td>
                                            
                                              <td data-label="Quantity">{i?.qty}</td>
                                              {/* <td data-label="Total Amount">₹ {i?.simpleData?.selling_price? i.simpleData?.selling_price*i.qty :i.configurableData?.filter((c)=>c.variant_name==i.variant_name)[0]?.selling_price*i.qty}</td> */}
                                              <td data-label="Total Amount">₹{i?.totalprice}</td>
                                          </tr>
                                              )
                                            })
                                          }
                                         
                                          
                                        
                                          
                                          </tbody>
                                      </table>
                                  </div>
                                  <hr></hr>
                <div className="flora-view">
                <div class="flora-row-common order-viw-py-detail view-col-box-wr-3-col">
                    <div className="flora-third-col">
                        <h5 class="bottom-gap bold-text-color">Payment Details</h5>
                       <div className="view-payment">
                         <p>{cur.paymentmethod} - {cur.paypal_payment_id?.length > 0 ? cur.paypal_payment_id.join(" , ") : cur.razorpay_orderid ? cur.razorpay_orderid : ""}</p>
                        
                        {
                            cur.paymentInfo && <div className="flora-one-col"> <p className="view-heading-bold">Payment Information <span>{cur.paymentInfo}</span></p></div>
                        }
                        {cur?.razorpayresponse && JSON.parse(cur.razorpayresponse).map((cc)=>{
                        return <>
                        Payment ID : {cc.id} ({cc.error_description}) <br/>
                        </>
                       })}
                         <div className="flora-one-col"> <p className="view-heading-bold">Order was placed using  <span>{cur.CURRENCY!=null ? cur.CURRENCY:'INR'}</span></p></div>
                     
                       </div>
                       
                    </div>
                    
                    <div className="flora-third-col">
                        <h5 class="bottom-gap bold-text-color">Delivery Details</h5>
                        <div className="view-payment">
                        <p><strong>Delivery Type</strong> {cur.deliverySlot=='standardDelivery'? 'Standard Delivery' : cur.deliverySlot=='midNightDelivery'?'Midnight Delivery': cur?.deliverySlot=='fixedTimeDelivery' ?'Fixed Time Delivery': cur?.deliverySlot=='courierDelivery'? 'Courier Delivery':''} </p>
                        {
                        cur.deliverySlot=='fixedTimeDelivery' &&
                       <p><strong>Delivery between </strong> {cur.DeliveryTime}</p>}
                       </div>
                    </div>
                    <div className="flora-third-col view-table-data-grand or-charge-view">
                   
                    <h5 className="bottom-gap bold-text-color">Order Charges</h5>
                    <div className="flora-one-col"><p className="view-heading-bold">Subtotal <span>₹ {cartSubTotalWIthGst}</span></p></div>
                    {/*<div className="flora-one-col"><p>GST ₹ {cur.gst}</p></div>*/}
                    {cur.adminDiscount!=0 ?  <div className="flora-one-col"><p className="view-heading-bold">Discount <span>₹ {cur.adminDiscount}</span></p></div> : cur.discountAmount ? <div className="flora-one-col"> <p className="view-heading-bold">Discount<span> ₹ {cur.discountAmount}</span></p></div> : <div></div>}
                    {cur?.coupon_code && <p> <b>Applied Coupon</b> : {cur.coupon_code}</p>}
                    {cur.adminDiscountReason && <p> <b>Discount Reason</b> : {cur.adminDiscountReason}</p>}
{
    cur.deliveryCharges ?
                    <div className="flora-one-col"><p className="view-heading-bold">Delivery Charges <span>₹ {cur.deliveryCharges}</span></p></div>
:<></>
                  }
{
    cur.additionalCharges ?
                    <div className="flora-one-col"><p className="view-heading-bold">Additional Charges <span>₹ {cur.additionalCharges} ({cur?.additionalChargesReason})</span></p></div>
:<></>
                  }
                    {/* <div className="flora-one-col"><p>Grand Total ₹ {cur.total_payment}</p></div> */}
                    <div className="flora-one-col"><p className="view-heading-bold">Grand Total <span>₹ {cur.total_payment.toFixed(2)} {(cur.CURRENCY && cur.CURRENCY != "INR") && `(${cur.CURRENCY}  ${cur.total_payment_in_user_currency} )`}</span></p></div>
                   
                
                    </div>

                   
                </div>
             </div>
            </div>
    
  
           
    
            
            
             
               
               
              
                    {
                      orderDetails[0]?.vendorData.length > 0 && orderDetails[0]?.vendorData.map((cur)=>{
                                 return (
                                  <div className="flora-view grey-heading-box">
                                  <h5 class="bottom-gap bold-text-color">Vendor Details</h5>
                                  <div class="view-vendor-single-list vendor-view-detail">
                                  <div class="flora-row-common view-col-box-wr-3-col">
                                      <div class="flora-third-col view-txt-list">
                                          <div class="view-heading-bold ">Store Name</div>
                                          <div class="view-heading-light">{cur.vendor_id?.business_name}</div>
                                      </div>
                                      <div class="flora-third-col view-txt-list">
                                          <div class="view-heading-bold">Vendor Phone</div>
                                          <div class="view-heading-light">{cur.vendor_id?.phone}</div>
                                      </div>
                                      <div class="flora-third-col view-txt-list">
                                          <div class="view-heading-bold">Vendor Email</div>
                                          <div class="view-heading-light"><a href="mailto:{cur.vendor_id?.email}">{cur.vendor_id?.email}</a></div>
                                          {cur.status != "Delivered" && 
                                          <button class="fill-button flora-left-gap" type="button" onClick={()=>{
                                           markDeliveredVendorWise(cur)
                                          }}>Mark Delivered</button>}
                                      </div>
                                  </div>
                                  <div class="view-order-table view-vendor-data-table vender-view-table order-view-inner-table">
                                      <table cellPadding="0" cellSpacing="0" width="100%">
                                          <thead>
                                          <tr>
                                              <th scope="col">Vendor Description</th>
                                              {/* <th scope="col">Product Status</th> */}
                                              {/* <th scope="col">AWB</th> */}
                                              <th scope="col">Price </th>
                                              <th scope="col">Quantity </th>
                                              <th scope="col">Total Amount </th>
                                          
                                          </tr>
                                          </thead>
                                          <tbody>
                                          {
                                            cur.products.length >0 && cur.products.map((i)=>{
                                              return(

                                              <tr>
                                              <td data-label="Vendor Description"><div dangerouslySetInnerHTML={{ __html: i.vendor_desc }} />{i?.variant_name? i?.variant_name.split('__')[1] :''} {i?.variant_name? i?.variant_name.split('__')[3]:''} </td>
                                              {/* <td data-label="Product Status">{i.status? i.status :cur.status}</td> */}
                                              {/* <td data-label="AWB">{i.AWB}</td> */}
                                              <td data-label="Price">₹ {i.vendor_price}</td>
                                              <td data-label="Quantity">{i.qty}</td>
                                              <td data-label="Total Amount">₹ {i.vendor_price*i.qty}</td>
                                          </tr>
                                              )
                                            })
                                          }
                                         
                                          
                                        
                                          
                                          </tbody>
                                      </table>
                                  </div>
                                  <div className="view-vendor-orderstatus vendor-view-status flora-row-common admin-orderview-vendor">
                                      <div className="flora-half-col">
                                          <div className="vendro-pro-status">
                                              <table cellPadding="0" cellSpacing="0">
                                                  <tbody>
                                                      <tr>
                                                          <td>Order Id</td>
                                                          <td>{cur.order_id}</td>
                                                      </tr>
                                                      <tr>
                                                          <td>Order Status</td>
                                                          <td>{cur.status} {(cur.status == 'Unacknowledged' || cur.status == 'Acknowledged' || cur.status=='Out For Delivery' || cur.status=='Hold') && <a className='fill-button small-btn-single-flora' target='_blank'
                                style={{padding:'4px'}} href={`/re-assign-order/${orderDetails[0]?.booking_code}?placedorderid=${cur.order_id}`}>Re-assign Order</a>}</td>
                                                      </tr>
                                                  </tbody>
                                              </table>
                                          </div>
                                      </div>
                                      <div className="flora-half-col">
                                          <div class="vendor-data-summary">
                                              <table>
                                                  <tbody>
                                                      <tr>
                                                          <td>Sub Total</td>
                                                          <td>₹ {cur.vendor_total_order_value - cur.vendor_delivery_charges}</td>
                                                      </tr>
                                                      {
                                                        cur.vendor_delivery_charges ?
                                                      <tr>
                                                          <td>Delivery Charges</td>
                                                          <td>₹ {cur.vendor_delivery_charges}</td>
                                                      </tr>:
                                                      <tr></tr>
                                                      }
                                                      <tr>
                                                          <td>Grand Total</td>
                                                          <td>₹ {cur.vendor_total_order_value}</td>
                                                      </tr>
                                                  </tbody>
                                              </table>
                                          </div>
                                      </div>
                                  </div>
                                  <div className="rcpt-delivery-row vendor-view-status flora-row-common">
                                 

{

    cur?.detail_of_recipient?.name  ?
                                 <>
                               
                                <div className="flora-half-col dt-recipt">
                                <hr></hr>
                                        <h5 className="bottom-gap bold-text-color">Details of Recipient</h5>
                                          <div className="vendro-pro-status">
                                              <table cellPadding="0" cellSpacing="0">
                                                  <tbody>
                                                    {
                                                        cur.detail_of_recipient.name &&
                                                      <tr>
                                                          <td>Name</td>
                                                          <td>{cur.detail_of_recipient.name}</td>
                                                      </tr>
                                                    }
                                                    {
                                                        cur.detail_of_recipient.phone && 
                                                      <tr>
                                                          <td>Phone</td>
                                                          <td>{cur.detail_of_recipient.phone}</td>
                                                      </tr>
                                                    }
                                                    {
                                                        cur.detail_of_recipient.relations && 
                                                      <tr>
                                                          <td>Relation</td>
                                                          <td>{cur.detail_of_recipient.relations}</td>
                                                      </tr>
                                                    }
                                                  </tbody>
                                              </table>
                                          </div>

                                </div>
                               
                                          </>
                                          :
                                       cur.products.filter((i)=>i.recipient_name!==null).length > 0 && 
                                        cur.products.map((i)=>  {
                                        return (

                                        <>
                               
                                        <div className="flora-half-col dt-recipt">
                                        <hr></hr>
                                                <h5 className="bottom-gap bold-text-color">Details of Recipient</h5>
                                                  <div className="vendro-pro-status">
                                                      <table cellPadding="0" cellSpacing="0">
                                                          <tbody>
                                                            {
                                                               i.recipient_name &&
                                                              <tr>
                                                                  <td>Name</td>
                                                                  <td>{ i.recipient_name}</td>
                                                              </tr>
                                                            }
                                                            {
                                                                cur.detail_of_recipient.phone && 
                                                              <tr>
                                                                  <td>Phone</td>
                                                                  <td>{cur.detail_of_recipient.phone}</td>
                                                              </tr>
                                                            }
                                                            {
                                                                i.receiver_name_relation && 
                                                              <tr>
                                                                  <td>Relation</td>
                                                                  <td>{i.receiver_name_relation}</td>
                                                              </tr>
                                                            }
                                                          </tbody>
                                                      </table>
                                                  </div>
        
                                        </div>
                                       
                                                  </>
                                        )
                                      }
                                                  )
                                       
                                     
}
{
                                        cur.delivery_boy &&
                                      <div className="flora-half-col dt-recipt">
                                       <hr></hr>
                                      <h5 className="bottom-gap bold-text-color">Details of Delivery Boy</h5>
                                          <div class="vendor-data-summary">
                                              <table cellPadding="0" cellSpacing="0">
                                                  <tbody>
                                                    {
                                                        cur?.delivery_boy?.name &&
                                                  <tr>
                                                          <td >Name</td>
                                                          <td>{cur?.delivery_boy?.name}</td>
                                                      </tr>
                                                    }
                                                    {
                                                      cur?.delivery_boy?.mobile &&  
                                                      <tr>
                                                          <td>Phone</td>
                                                          <td>{cur?.delivery_boy?.mobile}</td>
                                                      </tr>
                                                    }
                                                      {
                                                       cur?.delivery_boy?.whatsAppNo &&
                                                      <tr>
                                                          <td>WhatsApp</td>
                                                          <td>{cur.delivery_boy.mobile}</td>
                                                      </tr>
                                                      }
                                                      {
                                                       cur?.order_images.length >0 &&
                                                      <tr>
                                                          <td>Shipment Image </td>
                                                          <td onClick={()=>handleShow(cur?.order_images[0])}><img src={`${url}/upload/${cur?.order_images[0]}`} alt="Product Image" /></td>
                                                      </tr>
                                                      }
                                                  </tbody>
                                              </table>
                                          </div>
                                      </div>
                                     }
</div>
                                     
                                     
                                     </div>

                              </div>
                             
                                 )
                      })

                   
                    }
                    
               
                
               
                <div className="grey-heading-box">
                    <h5 class="bottom-gap bold-text-color">Comments History</h5>
                    <div className="comment-history comment-group-box-view">
                        <form>
                            <div class="form-group flora-row-common comment-grop-box ">
                               <div className="comment-group-col comment-check"><label><input type="checkbox" checked={NotifyUser} onChange={(e)=>setNotifyUser(e.target.checked)} name="ct-email"/> Notify Customer by Email</label></div>
                            </div>
                            <div class="form-group flora-row-common">
                                <label>Comment</label>
                                <textarea class="form-control" value={comment} onChange={(e)=>setComment(e.target.value)}></textarea>
                            </div>
                            <div class="form-group flora-row-common comment-detail-box">
                                <div className="flora-half-col comment-product-detail">
                                    {cur.comments.map((co)=>{
                                      // console.log("XXXXX", co)
                                        return (
                                            <div class="comment-product-detail-list">
                                        {/* <p>Jan 15,2023 2:30:30 PM to be Forwaded Customer Notify</p>  */}
                                        <ul>
                                            <li> By {co.by}</li>
                                            <li>{co.comment}</li>
                                            {co?.createDate && <li><Moment format="DD/MM/YYYY HH:mm:ss">{co.createDate}</Moment></li>}
                                        </ul>
                                    </div>
                                        )
                                    })}
                                </div>
                                <div className="flora-half-col comment-detail-btn">
                                    <div className="form-group">
                                        <button type="button" className="fill-button" onClick={()=>{
                                            AddComment()
                                        }}>AddComment</button>
                                    </div>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
                
            </div>
                )
             })
          
            :
            <Loader/>
          }
            </div>
          </div>
         
          <footer><p>Made with  by Tech9logy Creators</p></footer>
   </>
  )
} 