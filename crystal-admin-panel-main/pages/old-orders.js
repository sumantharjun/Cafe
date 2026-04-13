import { useEffect, useState } from "react"

import Pagination from "react-js-pagination";
import axiosInstance from "@/axiosConfig";
import cookie from 'js-cookie';
import swal from "sweetalert";
import Loader from "@/components/loader";
import { useRouter } from "next/router";
import Switch from "react-switch";
import Moment from "react-moment";
import 'moment-timezone';
import moment from 'moment';


export default function Drivers(props) {
  const[fullPageLoading, setFullPageLoading]=useState(false)
  const[activePage, setActivePage]=useState(1)
  const[totalItemsCount, setTotalItemsCount]=useState(0)
  const[Orders, setOrders]=useState([])
  const[SingleOrders, setSingleOrders]=useState('')
  const[PerPage,setPerPage] = useState(20)
 
  const[search, setSearch]=useState({
    customer_email:"",
    customer_name:null,
    dateFrom:"",
    dateTo:"",
    order_id:"",
    vendor_name:"",
    shipping_method:"",
    receiver_name:"",
    receiver_phone:"",
    city:"",
    state:"",
    order_status:"",
    payment_method_code:"",
    deliverydate:"",
    delivery_time:""
  })

const router=useRouter();

const[permissions, setPermissions] = useState('')
useEffect(()=>{
  if(cookie.get('permissions') && cookie.get('adminToken') ){

    let per=cookie.get('permissions');
    setPermissions(JSON.parse(per))
    
   
    if(!JSON.parse(per).includes('viewArchiveOrdersList')){
      // router.push('/404')
    }
    else{
      handlePageChange(1)
    }
  }else if(!cookie.get('permissions') || !cookie.get('adminToken') ){
    router.push('/admin-login')
  }
},[])


 
  const handlePageChange = async (page, count)=>{
    let perrpage = count ? count :PerPage

    setActivePage(page)
    setFullPageLoading(true)
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const Orders = await axiosInstance.post('/oldBoookingData/getAll',{...search,limit:page*perrpage,skip:(page -1)*perrpage})
    
    try{

      setOrders(Orders.data.data)
      setTotalItemsCount(Orders.data.count)
      setFullPageLoading(false)
    }
    catch(err){
      setFullPageLoading(false)
      console.log("error in fetching data", err)
    }
  }
  return (
    <>
        <div className="page-content">
        <div className="common-table-wrap">
          <div className="header-row flora-row-common">
            <div className="heading-left-content">
              <h1>Old Orders ({totalItemsCount})</h1>
            </div>
            
            {SingleOrders && <div className="heading-right-content">
              <button onClick={()=>setSingleOrders('')} className="fill-button">View Orders</button>

                </div>}
          </div>
          {SingleOrders ? <>
            <div className="view-page-content">
    
            <div className="flora-view grey-heading-box edit-veiw-order">
                <h5 class="bottom-gap bold-text-color">Order Details <span>({SingleOrders.order_increment_id})</span></h5>
                <div className="flora-row-common bottom-gap">
                    <div className="flora-row-common flora-third-col view-txt-list">
                        <div class="view-heading-bold ">Order Date & Time</div>
                        <div class="view-heading-light">< Moment format="DD/MM/YYYY hh:mm:ss a" tz="Asia/Kolkata">
    {new Date(SingleOrders?.order_date).getTime() + (5 * 60 + 30) * 60000}
  </Moment></div>


                    </div>
                <div className="flora-row-common flora-third-col view-txt-list">
                         <div class="view-heading-bold">Purchased From</div>
                        <div class="view-heading-light">{SingleOrders.store_name}</div>
                      
                    </div>
                    <div className="flora-row-common flora-third-col view-txt-list">
                         <div class="view-heading-bold">Placed From IP</div>
                        <div class="view-heading-light">{SingleOrders.remote_ip}</div>
                    
                    </div>
                    <div className="flora-row-common flora-third-col  view-txt-list">
                        <div class="view-heading-bold">Order Status</div>
                        <div class="view-heading-light">{SingleOrders.order_status =='complete'? 'Delivered':SingleOrders.order_status =='holded'? 'On Hold': SingleOrders.order_status =='closed'?'Refunded':SingleOrders.order_status == 'processing' ? 'To be Forwarded':SingleOrders.order_status}</div>
                       
                    </div>
                    
                    <div className="flora-row-common flora-third-col view-txt-list">
                        <div class="view-heading-bold">Your Message</div>
                        <div class="view-heading-light">{ SingleOrders?.mp_delivery_information && JSON.parse(SingleOrders?.mp_delivery_information)?.deliveryComment}</div>
                       
                    </div>
                    <div className="flora-row-common flora-third-col view-txt-list">
                        <div class="view-heading-bold">Order Comment/Special instructions</div>
                        <div class="view-heading-light">{SingleOrders.osc_order_comment} </div>
                       
                    </div>
                    
                </div>

                <div class="view-order-table view-order-layout view-vendor-data-table vender-view-table">
                                      <table class="common-table old-orderdetail-page" cellPadding="0" cellSpacing="0" width="100%">
                                          <thead>
                                          <tr>
                                              <th scope="col">Product Name </th>
                                              <th scope="col">Product SKU </th>
                                              <th scope="col">Quantity </th>                                          
                                              <th scope="col">Price </th>
                                              <th scope="col">Total </th>
                                          </tr>
                                          </thead>
                                          <tbody>
                                          {/* {
                                            SingleOrders.product_data.split(',').length >0 && SingleOrders.product_prices.split(',').map((i, ind)=>{
                                              return(

                                              <tr>
                                              <td data-label="Product Name" >  {SingleOrders.product_names.split(',')[ind]} </td>
                                              <td data-label="Product SKU">{SingleOrders.product_skus.split(',')[ind]}</td>
                                              <td data-label="Quantity"> {SingleOrders.product_qty_ordered.split(',').length > 1
      ? SingleOrders.product_qty_ordered.split(',')[ind]
      : SingleOrders.product_qty_ordered}</td>
                                              <td data-label="Price">{SingleOrders.order_currency_code} {parseFloat(i).toFixed(2)}</td>
                                              <td data-label="Total">{SingleOrders.order_currency_code} {parseFloat(SingleOrders.product_qty_ordered.split(',').length > 1
      ? SingleOrders.product_qty_ordered.split(',')[ind]
      : SingleOrders.product_qty_ordered)*i} </td>
                                            
                                          </tr>
                                              )
                                            })
                                          } */}
                                         
                                         {
                                         
                                      SingleOrders.product_data.split(',').length >0 &&  SingleOrders.product_data.split(',').map((i)=>{
                                                   
                                            return(
                                              <tr>
                                              <td data-label="Product Name" >  {i.split('|')[0]} </td>
                                              <td data-label="Product SKU">{i.split('|')[1]}</td>
                                              <td data-label="Quantity"> {parseFloat(i.split('|')[4]).toFixed(2)}</td>
                                              <td data-label="Price">{SingleOrders.order_currency_code && SingleOrders.order_currency_code} {parseFloat(i.split('|')[2]).toFixed(2)}</td>
                                              <td data-label="Total">{SingleOrders.order_currency_code} {(parseFloat(i.split('|')[4]) * parseFloat(i.split('|')[2])).toFixed(2)} </td>
                                            
                                          </tr>
                                            )
                                          })
                                         }
                                         
                                        
                                          
                                          </tbody>
                                      </table>
                                  </div>
               
                <div className="flora-view">
                <div class="flora-row-common">
                    <div className="flora-third-col">
                        <h5 class="bottom-gap bold-text-color">Payment Details</h5>
                       <div className="view-payment">
                         <p>{SingleOrders.payment_method_code}</p>
                        
                        
                         <div className="flora-one-col"> <p className="view-heading-bold">Order was placed using  <span>{SingleOrders.order_currency_code}</span></p></div>
                     
                       </div>
                       
                    </div>
                    
                    <div className="flora-third-col">
                        <h5 class="bottom-gap bold-text-color">Delivery Details</h5>
                        <div className="view-payment">
                        <p><strong>Delivery Type</strong> {SingleOrders.order_shipping_description.includes('Delivery Type -') ? SingleOrders.order_shipping_description.replace('Delivery Type - ', '') : SingleOrders.order_shipping_description == 'Fixed Time - Fixed Time' ? "Fixed Time" : SingleOrders.order_shipping_description}</p>
                        
                       <p><strong>Delivery Date : </strong>{ SingleOrders.deliverydate?  <Moment format="DD/MM/YYYY">{SingleOrders.deliverydate}</Moment>: 'N/A'}</p>
                     {SingleOrders.delivery_time &&   <p><strong>Delivery Time : </strong> {SingleOrders.delivery_time}</p>
}
                       </div>
                    </div>
                    <div className="flora-third-col view-table-data-grand">
                   
                    <h5 className="bottom-gap bold-text-color">Order Charges</h5>
                    <div className="flora-one-col"><p className="view-heading-bold">Subtotal <span>₹ {SingleOrders.base_subtotal}</span></p></div>
                    {SingleOrders.tax_amount ?<div className="flora-one-col"><p className="view-heading-bold">Tax <span>₹ {SingleOrders.tax_amount} </span></p></div> :<p className="view-heading-bold">Tax <span>₹ 0 </span></p>}
                   <div className="flora-one-col"><p className="view-heading-bold">Discount <span>₹ {SingleOrders.base_discount_amount}</span></p></div>

                    <div className="flora-one-col"><p className="view-heading-bold">Delivery Charges <span>₹ {SingleOrders.shipping_amount}</span></p></div>

                    {/* <div className="flora-one-col"><p>Grand Total ₹ {cur.total_payment}</p></div> */}
                    <div className="flora-one-col"><p className="view-heading-bold">Grand Total  <span>₹ {SingleOrders.base_grand_total}</span></p></div>                
                    </div>

                </div>
             </div>
            </div>
    

            <div className="flora-view grey-heading-box edit-veiw-order">
                <h5 class="bottom-gap bold-text-color">Account Information</h5>
                <div className="flora-row-common large-bottom-gap">
                    <div className="flora-row-common flora-half-col view-txt-list">
                        <div class="view-heading-bold ">Customer Name</div>
                        <div class="view-heading-light">{SingleOrders.customer_name}</div>
                    </div>
                    <div className="flora-row-common flora-half-col view-txt-list">
                        <div class="view-heading-bold">Email</div>
                        <div class="view-heading-light"><a href={`mailto:${SingleOrders.customer_email}`}>{SingleOrders.customer_email}</a></div>
                    </div>

                    {/* <div className="flora-row-common flora-half-col view-txt-list">
                        <div class="view-heading-bold">Customer Group</div>
                        <div class="view-heading-light">General</div>
                       
                    </div> */}
                    {/* <div className="flora-row-common flora-half-col view-txt-list">
                         <div class="view-heading-bold">Customer Type</div>
                        <div class="view-heading-light">Old</div>
                      
                    </div> */}
                   
                </div>
               
                <div class="flora-row-common">
                    <div className="flora-half-col">
                        <h5 class="bottom-gap bold-text-color">Billing Address</h5>
                        <address>
                             {SingleOrders.billing_address_id?.name && SingleOrders.billing_address_id?.name}<br/> {SingleOrders.billing_address_id?.telephone && SingleOrders.billing_address_id?.telephone}<br/> {SingleOrders.billing_address_id?.houseNo && SingleOrders.billing_address_id?.houseNo}<br/>{SingleOrders.billing_address_id?.street && SingleOrders.billing_address_id?.street}<br/> {SingleOrders.billing_address_id?.city && SingleOrders.billing_address_id?.city}<br/>{SingleOrders.billing_address_id?.state && SingleOrders.billing_address_id?.state}<br/>{SingleOrders.billing_address_id?.pincode && SingleOrders.billing_address_id?.pincode}<br/>{SingleOrders.billing_address_id?.country && SingleOrders.billing_address_id?.country}
                        </address>
                    </div>
                    <div className="flora-half-col">
                        <h5 class="bottom-gap bold-text-color">Shipping Address</h5>
                        <address>
                        {SingleOrders.shipping_address_id?.name && SingleOrders.shipping_address_id?.name}<br/> {SingleOrders.shipping_address_id?.telephone && SingleOrders.shipping_address_id?.telephone}<br/> {SingleOrders.shipping_address_id?.houseNo && SingleOrders.shipping_address_id?.houseNo}<br/> {SingleOrders.shipping_address_id?.street && SingleOrders.shipping_address_id?.street}<br/>{SingleOrders.shipping_address_id?.city && SingleOrders.shipping_address_id?.city}<br/>{SingleOrders.shipping_address_id?.state && SingleOrders.shipping_address_id?.state}<br/>{SingleOrders.shipping_address_id?.pincode && SingleOrders.shipping_address_id?.pincode}<br/>India
                        </address>
                    </div>

                </div>
             
            </div>
    
            </div>
          </> : <>
          
            <div className="table-filter filter-order-main" >
              <form className="filter-data-box">
              <div className="form-group"><input type="text" placeholder="Order Id" onChange={(e)=>{
                setSearch({...search,order_increment_id:e.target.value})
              }}/></div>
             
              <div className="form-group form-date-to-from"> <label>Purchase Date</label><input type="Date" placeholder="From Date" onChange={(e)=>{
                setSearch({...search,dateFrom:e.target.value})
              }}/>
              <input type="Date" placeholder="To Date" onChange={(e)=>{
                setSearch({...search,dateTo:e.target.value})
              }}/>
              </div>
              {/* <div className="form-group"></div> */}
              <div className="form-group"><label>Delivery Date</label><input type="Date" placeholder="Delivery Date" onChange={(e)=>{
                setSearch({...search,delivery_date:e.target.value})
              }}/></div>
              <div className="form-group"><input type="text" placeholder="Delivery Time" onChange={(e)=>{
                setSearch({...search,delivery_time:e.target.value})
              }}/></div>
              <div className="form-group"><input type="text" placeholder="Customer Name" onChange={(e)=>{
                setSearch({...search,customer_name:e.target.value})
              }}/></div>
              <div className="form-group"><input type="text" placeholder="Customer Email" onChange={(e)=>{
                setSearch({...search,customer_email:e.target.value})
              }}/></div>
               <div className="form-group"><input type="text" placeholder="Reciever Name" onChange={(e)=>{
                setSearch({...search,receiver_name:e.target.value})
              }}/></div>
              <div className="form-group"><input type="text" placeholder="Reciever Phone" onChange={(e)=>{
                setSearch({...search,receiver_phone:e.target.value})
              }}/></div>
              <div className="form-group"><input type="text" placeholder="Vendor" onChange={(e)=>{
                setSearch({...search,vendor_name:e.target.value})
              }}/></div>
              <div className="form-group"><input type="text" placeholder="Shipping Method" onChange={(e)=>{
                setSearch({...search,shipping_method:e.target.value})
              }}/></div>
              <div className="form-group"><input type="text" placeholder="Shipping City" onChange={(e)=>{
                setSearch({...search,city:e.target.value})
              }}/></div>
              
              <div className="form-group"><input type="text" placeholder="Shipping State" onChange={(e)=>{
                setSearch({...search,state:e.target.value})
              }}/></div>
              <div className="form-group"> <select onChange={(e)=>{
                setSearch({...search, payment_method_code : e.target.value})
              }}>
                  <option value=""> Payment</option>
                <option value="Paid"> Paid</option>
                <option value="Credit"> Credit</option>
                <option value="razorpay"> Razorpay</option>
                <option value="Paypal"> Paypal</option>
                <option value="paytm_cc"> Paytm</option>
                <option value="checkmo"> Checkmo</option>


                </select></div>
               <div className="form-group">  <select onChange={(e)=>{
                  setSearch({...search, order_status : e.target.value})
                  }}>
                    <option value="">Status</option>
                   {/* <option value="To be forwarded">To be forwarded</option>
                    <option value="Forwarded">Forwarded</option> */}
                    <option value="Acknowledged">Acknowledged</option>
                    <option value="Unacknowledged">Unacknowledged</option>
                    <option value="holded">On Hold</option>
                    <option value="processing">To be Forwarded	</option>
                    {/* <option value="On Hold">On Hold</option> */}

                    <option value="Out for Delivery">Out for Delivery</option>
                    <option value="complete">Delivered</option>
                    <option value="Pending">Pending</option>
                    <option value="closed">Refunded</option>
                    <option value="canceled">Canceled</option>
                    <option value="Failed">Failed</option>

  
  
  
                  </select></div>
              
               
              <div className="form-group"><button type="button" onClick={()=>handlePageChange(1)}><i class="fa-solid fa-magnifying-glass"></i></button>
              <button type="button" onClick={()=>router.reload()}><i class="fa-solid fa-rotate-right"></i></button>
</div>
              </form>
            </div>
            <div className="table-data scroll-x-common-desktop-view">
            {fullPageLoading ? 
            <Loader/> :
            <>
              <table className="common-table" cellPadding="0" cellSpacing="0" align="left" width="100%">
                <thead>
                  <tr>
                  <th scope="col">Order ID</th>
                  <th scope="col">Purchased on</th>
                  <th scope="col">Delivery Date</th>
                  <th scope="col">Delivery Time</th>
                  <th scope="col">Customer Email</th>
                  <th scope="col">Customer Name</th>
                  <th scope="col">Customer Group</th>
                  <th scope="col">Billing Name</th>
                  <th scope="col">Shipping City</th>
                  <th scope="col">Shipping State</th>
                  <th scope="col">Receiver name</th>
                  <th scope="col">Receiver phone</th>
                  <th scope="col">Grand Total (Base)</th>
                  <th scope="col">Vendor Price</th>
                  <th scope="col">Vendor</th>
                  <th scope="col">Payment Method</th>
                  <th scope="col">Shipping Method</th>
                  <th scope="col">Status</th>
                  <th scope="col">View</th>




                  </tr>
                </thead>
                <tbody>
                  
                {Orders?.length > 0 && Orders.map((cur)=>{
let updatedDate = new Date(cur?.order_date).getTime() + (5 * 60 + 30) * 60000;
return (
                <tr>
                  <td data-label="Order ID">{cur.order_increment_id}</td>
                  <td data-label="Purchased on"><Moment format="DD/MM/YYYY hh:mm:ss a">{updatedDate}</Moment></td>
                  <td  data-label="Delivery Date">{cur?.deliverydate? <Moment format="DD/MM/YYYY">{cur?.deliverydate}</Moment>:'N/A'}
                       </td>
                  <td  data-label="Delivery Time">{cur?.delivery_time}  </td>
                  <td  data-label="Customer Email">{cur.customer_email}  </td>
                  <td  data-label="Customer Name">{cur.customer_name}  </td>
                  <td  data-label="Customer Group">{!cur.customer_id ? "Not Logged In" : cur.userData[0]?.user_type ?  `${cur.userData[0]?.user_type} (${cur.userData[0]?.version})` : ""}  </td>

                  <td  data-label="Billing Name">{cur.billing_address_id?.name}  </td>
                  <td  data-label="Shipping City">{cur.shipping_address_id?.city}  </td>
                  <td  data-label="Shipping State">{cur.shipping_address_id?.state}  </td>
                  <td  data-label="Receiver name">{cur.shipping_address_id?.name}  </td>
                  <td  data-label="Receiver Phone">{cur.shipping_address_id?.telephone}  </td>
                  <td  data-label="Grand Total (Base)">₹ {cur.base_grand_total}  </td>
                  <td  data-label="Vendor Total">₹ {Number(cur.vendor_price)}  </td>
                  <td  data-label="Vendor">{cur.vendor_name}  </td>
                  <td  data-label="Payment Method">{cur.payment_method_code}  </td>
                  <td  data-label="Shipping Method">{cur.shipping_method == 'flatrateone_flatrate' || (cur.shipping_method == 'matrixrate_matrixrate_108' ||cur.shipping_method == 'matrixrate_matrixrate_5' || cur.shipping_method == 'matrixrate_matrixrate_11') ? "Fixed time delivery" : cur.shipping_method == 'freeshipping_freeshipping' ? "Free Shipping" : cur.shipping_method == "matrixrate_matrixrate_free" ? "Standard Delivery" : cur.shipping_method =='flatratetwo_flatrate'?'Midnight Delivery': cur.shipping_method}  </td>
                  <td  data-label="Status">{cur.order_status =='complete'? 'Delivered' : cur.order_status =='closed'?'Refunded': cur.order_status =='holded'?'On Hold': cur.order_status == 'processing' ? 'To be Forwarded' :cur.order_status}  </td>
                  <td  data-label="View"> <button className="text-underline" onClick={()=>setSingleOrders(cur)}>View</button> </td>




                
                </tr>
                  )
                })}
                
                </tbody>
              </table>
              {Orders?.length == 0 && <h2 className="no-data-table">No Order found</h2>}
              </>
              }
              </div>
              </>}
            </div>
            <h6 className="bottom-pagination">Per Page</h6>
            <select className="bottom-number-pagination" value={PerPage} onChange={(e)=>{
              setPerPage(e.target.value)
              setTimeout(()=>{
              handlePageChange(1, e.target.value)
              },500)
              }}>
              <option value='20'>20</option>
              <option value='100'>100</option>
              <option value='200'>200</option>
              <option value='500'>500</option>
              <option value='1000'>1000</option>
            </select>
            {(totalItemsCount > 0 && !SingleOrders) &&
            <Pagination
                    hideNavigation
                    activePage={activePage}
                    itemsCountPerPage={20}
                    totalItemsCount={totalItemsCount}
                    onChange={handlePageChange}
                  />}
                  
          </div>
        
   </>
  )
} 