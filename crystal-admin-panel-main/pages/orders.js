import { useRouter } from 'next/router'
import React, { useEffect, useState } from 'react'
import cookie from 'js-cookie';
import axiosInstance from '@/axiosConfig';
import Link from 'next/link';
import { Modal, ModalHeader, ModalTitle } from 'react-bootstrap';
import Pagination from "react-js-pagination";
import Moment from "react-moment";
import Loader from "@/components/loader";
import Select from "react-select";
import swal from 'sweetalert';
import TableActionsMenu from "@/components/ui/table-actions-menu";

function orders() {
  const[showwadd, setShowadd]=useState(false);
  const [showModal, setShowModal] = useState(false);
  const[errMsgArr, setErrMsgArr] = useState([])
  const[fullPageLoading, setFullPageLoading]=useState(false);
  const[activePage, setActivePage]=useState(1)
  const[orders, setOrders] = useState([]);
  const[AllCouloms, setAllCouloms] = useState(['Order Id', 'Purchased on', 'Delivery Date', 'Shipping City', 'Shipping State','Customer Email', 'Bill To Name', 'Receiver Name', 'Sender Phone', 'Receiver Phone','Vendors', 'Vendor Status','Vendor Amount','AWB','Order Amount', 'Payment Method' , 'Shipping Method', 'Status','Device/Browser', 'Action','Payment Id', 'Tickets' ,'Occasion', 'Products', 'Products Status']);
  const[SelectedCouloms, setSelectedCouloms] = useState([
    'Order Id', 
    'Purchased on', 
    'Delivery Date', 
    'Shipping City', 
    'Customer Email', 
    'Status', 
    'Order Amount',
    'Action'
  ])
  const[vendors,setVendors] = useState('')
  const[PerPage,setPerPage] = useState(20)
  const[permissions, setPermissions] = useState('');
  const[totalItemsCount, setTotalItemsCount]=useState(0);
  const[notifyUser,setNotifyUser]=useState(false)
  const[search, setSearch] = useState({
    vendors:"",
    receiverName:"",
    shippingCity:"",
    vendorStatus:"",
    shippingMethod:"",
    DeliveryDateFrom:"",
    DeliveryDateTo:"",
    startDate:"",
    endDate:"",
    paymentmethod:"",
    total_payment:"" ,
    booking_code:"",
    status:null,
    userName:"",
    userEmail:"",
    userMobile:"",
    receiverPhone:""
  })
    const router= useRouter()
  useEffect(() =>{
    setPerPage(cookie.get('PerPage') ? cookie.get('PerPage') : 20)
    if(cookie.get('SelectedCouloms')){
  setSelectedCouloms(JSON.parse(cookie.get('SelectedCouloms')))
    } else {
      setSelectedCouloms(AllCouloms)
    }
    
   
  },[])

  useEffect(()=>{
    if(cookie.get('permissions')){

      let per=cookie.get('permissions');
      setPermissions(JSON.parse(per))
      if(!JSON.parse(per).includes('viewOrderList')){
        // router.push('/404')
      }else{
        handlePageChange(1)
      }
    }else{
      router.push('/admin-login')
    }
  },[])


  const handlePageChange = async (page, count)=>{
    let perrpage = count ? count : cookie.get('PerPage') ? cookie.get('PerPage') : PerPage
    setActivePage(page)
    setFullPageLoading(true)
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const Orders = await axiosInstance.post('/getAllBookingByAdminFi',{...search,limit:page*perrpage,skip:(page -1)*perrpage});
    setOrders(Orders.data.data)
    setTotalItemsCount(Orders.data.count)
    setFullPageLoading(false)
  }


  const handleEdit= async (id)=>{
    // console.log("Redirected to edit page with vendor id ", id);
    
   
    router.push(`/order/update/${id}`)
      }

      const downloadSheet = async () => {
        axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
        try {
          const response = await axiosInstance.post(`/downloadOrdersCsvByAdmin`,{...search});
          if (response && response.data) {
            const blob = new Blob([response.data], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = "Orders.csv";
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            swal({
              title: "Orders downloaded, successfully",
              text: "Check the download/selected folder",
              icon: "success",
              timer:3000
            })
          } else {
            swal("No CSV data found in the response");
          }
        } catch (error) {
          console.error('Error downloading file:', error);
         
          swal({
            title: "Error downloading file",
            text: error.message, // Display the specific error message
            icon: "warning",
            dangerMode: true,
            timer:3000
          });
        }
      };    
      const updateBulkStatus = async (status)=>{
        // console.log("&&&&&&", status)
         
        if(status == 'Print'){
          handleMultipleOrdersPrint(orders.filter((cc)=>cc?.checked))
          return
        }
        // if(status =='Out For Delivery' || status=='Delivered'){
          if(status !='Acknowledged'){
          swal({
            text:'Do you want to notify the user?',
            buttons: ["No", 'Yes'],
          }).then(async(result)=>{
            if(result){
              axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
              const response =  await axiosInstance.post('/bookings/BulkStatusUpdateByAdminV2',{booking_ids:orders.filter((cc)=>cc?.checked).map((cur)=>cur._id), status:status,notifyUser:true})
               handlePageChange(activePage)
            }
            else{
              axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
              const response =  await axiosInstance.post('/bookings/BulkStatusUpdateByAdminV2',{booking_ids:orders.filter((cc)=>cc?.checked).map((cur)=>cur._id), status:status,notifyUser:false})
               handlePageChange(activePage)
            }
          })
        }else{
          axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
          const response =  await axiosInstance.post('/bookings/BulkStatusUpdateByAdminV2',{booking_ids:orders.filter((cc)=>cc?.checked).map((cur)=>cur._id), status:status,notifyUser:true})
           handlePageChange(activePage)
        }
       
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

  printWindow.print();
  printWindow.close();
};

    
    let orderTemplate = (order, datee) => `
<style>
@page {
  size: auto;
  margin: 0mm; /* Set margins to 0 to remove default margins */
}

/* Reset all unwanted borders/shadows */
* {
  border: none !important;
  box-shadow: none !important;
}

/* Tables should not render ghost borders */
table, td, th {
  border: none !important;
  border-collapse: collapse !important;
}

/* Remove spacing that may appear as faint lines */
p {
  margin: 0 !important;
  padding: 0 !important;
}

/* Print color adjustments for consistent rendering */
@media print {
  body {
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
}
</style>

<table cellPadding="0" cellSpacing="0" width="700" align="center" style="font-family:arial; margin-top: 80px;">
		<tbody>
			<tr>
				<td style="width:175px; vertical-align:top; padding-right:10px;box-sizing:border-box; display:table-cell;">
					<table cellPadding="0" cellSpacing="0" width="100%" align="center">
						<tbody>
							<tr>
								<td style="font-size:10px; text-align:left; word-break: break-word;">Date: ${datee} <br/>Order: ${order.booking_code}<br/>
                <br/>
                ${order.bookingdetail.map((cc)=>{
                  // console.log("889999", cc.qty)
                  
                  return `<p style="word-break: break-word;">
                    ${cc?.vendor_desc}
                    ${cc?.variant_name? cc?.variant_name.split('__')[1] :''} ${cc?.variant_name? cc?.variant_name.split('__')[3]:''}
                    X ${cc?.qty} 
                  </p>
                  </br>
                  `
                })}
                 <br><br/>
                </td>
							</tr>
							<tr>
								<td style="font-size:10px;text-transform:capitalize;">Sign Here</td>
							</tr>
						</tbody>
					</table>
				</td>
				<td style="padding-left:10px; width:50%; box-sizing:border-box; width:350px; vertical-align:top; display:table-cell;">
					<table cellPadding="0" cellSpacing="0" width="100%" align="center">
						<tbody>
							<tr>
								<td style="background-color:#ffffff;padding:30px 20px;box-sizing:border-box;border-radius:20px;">
									<table cellPadding="0" cellSpacing="0" width="100%" style="font-size:16px; color:#565656;">
										<tbody>
											<tr>
												<td style="font-size:12px;">
													Date: ${datee} <br/>
												</td>
											</tr>
											<tr>
												<td style="font-size:12px; word-break: break-word;">
													Order: <span style="font-size:10px; word-break: break-word;">${order.booking_code}<br/><br/><br/></span>
												</td>
											</tr>
											<tr>
												<td style="font-size:12px;">
                        ${order.shipping_address?.name && order.shipping_address?.name}<br/> ${order.shipping_address?.telephone && order.shipping_address?.telephone}<br/> ${(order.shipping_address?.street || order.shipping_address?.houseNo) ? `${order.shipping_address?.street || ''} ${order.shipping_address?.houseNo || ''}` : ''}<br/> ${order.shipping_address?.city && order.shipping_address?.city} <br/> ${order.shipping_address?.locality && order.shipping_address?.locality}<br/> ${order.shipping_address?.pincode && order.shipping_address?.pincode}
													<br/><br/>
													From:<br/> <span style="font-size:12px;">${order.senderName ? order.senderName : ""}</span>
												</td>
											</tr>
										</tbody>
									</table>
								</td>
							</tr>
						</tbody>
					</table>
				</td>
				<td style="width:175px;text-align:right;">
				</td>
			</tr>
		</tbody>
	</table>
`;

const handleOrderPrint = (order) => {
  // console.log(order)
  let deliverDate = new Date(order.DeliveryDate)
  const day = deliverDate.getDate().toString().padStart(2, '0');
  const month = (deliverDate.getMonth() + 1).toString().padStart(2, '0'); // Months are zero-based
  const year = deliverDate.getFullYear();
const printWindow = window.open('', '_blank');
printWindow.document.title = 'Print Message';
const templateContent = document.createElement('div');
templateContent.innerHTML = orderTemplate(order, `${day}/${month}/${year}`);
printWindow.document.body.appendChild(templateContent);
printWindow.print();
printWindow.close();
};
const generateOrderTemplates = (orders) => {
  return orders.map((order) => {
    let deliverDate = new Date(order.DeliveryDate);
    const day = deliverDate.getDate().toString().padStart(2, '0');
    const month = (deliverDate.getMonth() + 1).toString().padStart(2, '0'); // Months are zero-based
    const year = deliverDate.getFullYear();
    
    return orderTemplate(order, `${day}/${month}/${year}`);
  });
};
const handleMultipleOrdersPrint = (orders) => {
  const combinedTemplate = generateOrderTemplates(orders).join('<div style="page-break-before: always;"></div>');

  const printWindow = window.open('', '_blank');
  printWindow.document.title = 'Print Orders';
  const templateContent = document.createElement('div');
  templateContent.innerHTML = combinedTemplate;
  printWindow.document.body.appendChild(templateContent);
  printWindow.print();
  printWindow.close();
};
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
  return (
    <div className="page-content">
      <div className="common-table-wrap">
        <div className="header-row flora-row-common">
          <div className="heading-left-content order-left-box-heading">
            <h1>Orders ({totalItemsCount})</h1>
          </div>
          
          <div className="heading-right-content order-right-top-box">
            {/* {console.log("55555", orders)} */}
            {orders.filter((cc)=>{return(cc?.checked && cc?.BookingStatusByAdmin!='Cancelled' && cc?.BookingStatusByAdmin!='Delivered')}).length > 0 && 
            <Select
              className="basic-multi-select"
              classNamePrefix="select"
              placeholder="Update Status"
              isClearable
              menuPortalTarget={typeof window !== 'undefined' ? document.body : undefined}
              options={[
                {label:'Acknowledged', value:'Acknowledged'},
                {label:'Test', value:'Test'},
                // {label:'To be forwarded', value:'To be forwarded'},
                // {label:'Forwarded', value:'Forwarded'},
                {label:'Out For Delivery', value:'Out For Delivery'},
                {label:'Delivered', value:'Delivered'},
                {label:'Hold', value:'Hold'},
                {label:'Cancelled', value:'Cancelled'},
                {label:'Redelivered', value:'Redelivered'},
                {label:'Refund', value:'Refund'},
                {label:'Hold CL', value:'Hold CL'},
                {label:'Print Order', value:'Print'}
              ]}
              onChange={(opt)=>{
                if(opt?.value){
                  updateBulkStatus(opt.value)
                }
              }}
            />
            }
            {/* <button onClick={()=>router.reload()} className="fill-button">Reset Filter</button> */}
           {
            permissions.includes('createOrderFromBackend') &&
            <button type="button" onClick={()=>router.push('/add-order')} className="fill-button">Create Order</button>
           }
          </div> 
        </div>
        
        <div className="select-column-common">
          <Select
            defaultValue={cookie.get('SelectedCouloms') ? JSON.parse(cookie.get('SelectedCouloms')).map((cc)=>{
              return {label:cc, value :cc}
            }) : []}
            value={SelectedCouloms.map((cc)=>{
              return {label:cc, value :cc}
            })}
            isMulti
            name="column_selector"
            onChange={(cat)=>{
              let arr = cat ? cat.map((cc)=>cc.label) : []
              setSelectedCouloms(arr)
              cookie.set('SelectedCouloms', JSON.stringify(arr))
            }}
            options={AllCouloms.map((co)=>{
              return {label:co,value:co}
            })}
            className="basic-multi-select"
            classNamePrefix="select"
            placeholder="Select columns to display..."
              menuPortalTarget={typeof window !== 'undefined' ? document.body : undefined}
          />
        </div>
        
        <div className="table-filter filter-order-main">
          <form className="filter-data-box" onSubmit={(e)=>{
            e.preventDefault()
            handlePageChange(1)
          }}>
            {SelectedCouloms.includes('Order Id') && 
            <div className="form-group"><input type="text" placeholder="Order Id" onChange={(e)=>{
              setSearch({...search,booking_code:e.target.value})
            }}/></div>}
            
            {SelectedCouloms.includes('Purchased on') && 
            <div className="form-group form-date-to-from">
              <label>Purchase Date</label>
              <input type="date" placeholder="From" onChange={(e)=>{
                setSearch({...search,startDate:e.target.value})
              }}/>
              <input type="date" placeholder="To" onChange={(e)=>{
                setSearch({...search,endDate:e.target.value})
              }}/>
            </div>}
            
            {SelectedCouloms.includes('Delivery Date') && 
            <div className="form-group form-date-to-from">
              <label>Delivery</label>
              <input type="date" placeholder="From" onChange={(e)=>{
                setSearch({...search,DeliveryDateFrom:e.target.value})
              }}/>
              <input type="date" placeholder="To" onChange={(e)=>{
                setSearch({...search,DeliveryDateTo:e.target.value})
              }}/>
            </div>}
            
            {SelectedCouloms.includes('Shipping City') && 
            <div className="form-group"><input type="text" placeholder="Shipping City" onChange={(e)=>{
              setSearch({...search,shippingCity:e.target.value})
            }}/></div>}
            
            {SelectedCouloms.includes('Shipping State') && 
            <div className="form-group"><input type="text" placeholder="Shipping State" onChange={(e)=>{
              setSearch({...search,shippingState:e.target.value})
            }}/></div>}
            
            {SelectedCouloms.includes('Shipping Method') && 
            <div className="form-group">
              <Select
                className="basic-multi-select"
                classNamePrefix="select"
                placeholder="Shipping Method"
                isClearable
                menuPortalTarget={typeof window !== 'undefined' ? document.body : undefined}
                options={[
                  {label:'Standard', value:'standardDelivery'},
                  {label:'Fixed Time', value:'fixedTimeDelivery'},
                  {label:'Midnight', value:'midNightDelivery'},
                  {label:'Courier', value:'courierDelivery'}
                ]}
                onChange={(opt)=>{
                  setSearch({
                    ...search,
                    shippingMethod: opt ? opt.value : null
                  })
                }}
              />
            </div>}
            
            {SelectedCouloms.includes('Customer Email') && 
            <div className="form-group"><input type="text" placeholder="Customer Email" onChange={(e)=>{
              setSearch({...search,userEmail:e.target.value})
            }}/></div>}
            
            {SelectedCouloms.includes('Sender Phone') && 
            <div className="form-group"><input type="text" placeholder="Sender Phone" onChange={(e)=>{
              setSearch({...search,userMobile:e.target.value})
            }}/></div>}
            
            {SelectedCouloms.includes('Receiver Phone') && 
            <div className="form-group"><input type="text" placeholder="Receiver Phone" onChange={(e)=>{
              setSearch({...search,receiverPhone:e.target.value})
            }}/></div>}
            
            {SelectedCouloms.includes('Occasion') && 
            <div className="form-group"><input type="text" placeholder="Occasion" onChange={(e)=>{
              setSearch({...search,occasion:e.target.value})
            }}/></div>}
            
            {SelectedCouloms.includes('Vendors') && 
            <div className="form-group"><input type="text" placeholder="Vendors" onChange={(e)=>{
              setSearch({...search,vendors:e.target.value})
            }}/></div>}
            
            {SelectedCouloms.includes('Vendor Status') && 
            <div className="form-group">
              <Select
                className="basic-multi-select"
                classNamePrefix="select"
                placeholder="Vendor Status"
                isClearable
                menuPortalTarget={typeof window !== 'undefined' ? document.body : undefined}
                options={[
                  {label:'Acknowledged', value:'Acknowledged'},
                  {label:'Unacknowledged', value:'Unacknowledged'},
                  {label:'Hold', value:'Hold'},
                  {label:'Out For Delivery', value:'Out For Delivery'},
                  {label:'Delivered', value:'Delivered'}
                ]}
                onChange={(opt)=>{
                  setSearch({
                    ...search,
                    vendorStatus: opt ? opt.value : null
                  })
                }}
              />
            </div>}
            
            {SelectedCouloms.includes('Status') && 
            <div className="form-group">
              <Select
                className="basic-multi-select"
                classNamePrefix="select"
                placeholder="Status"
                isClearable
                menuPortalTarget={typeof window !== 'undefined' ? document.body : undefined}
                options={[
                  {label:'Test', value:'Test'},
                  {label:'To be forwarded', value:'To be forwarded'},
                  {label:'Forwarded', value:'Forwarded'},
                  {label:'Acknowledged', value:'Acknowledged'},
                  {label:'Hold', value:'Hold'},
                  {label:'Refund', value:'Refund'},
                  {label:'Hold CL', value:'Hold CL'},
                  {label:'Out for Delivery', value:'Out For Delivery'},
                  {label:'Delivered', value:'Delivered'},
                  {label:'Redelivered', value:'Redelivered'},
                  {label:'Failed', value:'Failed'},
                  {label:'Cancelled', value:'Cancelled'}
                ]}
                onChange={(opt)=>{
                  setSearch({...search, status : opt ? opt.value : ''})
                }}
              />
            </div>}
            
            {SelectedCouloms.includes('Payment Method') && 
            <div className="form-group">
              <Select
                className="basic-multi-select"
                classNamePrefix="select"
                placeholder="Payment"
                isClearable
                menuPortalTarget={typeof window !== 'undefined' ? document.body : undefined}
                options={[
                  {label:'Credit', value:'Credit'},
                  {label:'Razorpay', value:'Razorpay'},
                  {label:'Paypal', value:'Paypal'},
                  {label:'Cashfree', value:'Cashfree'},
                  {label:'Paid(Razorpay)', value:'Paid(Razorpay)'},
                  {label:'Paid(Paypal)', value:'Paid(Paypal)'},
                  {label:'Paid(Ccavenue)', value:'Paid(Ccavenue)'},
                  {label:'Paid(Bank Transfer)', value:'Paid(Bank Transfer)'},
                  {label:'Paid(Wallet)', value:'Paid(Wallet)'},
                  {label:'CC Avenue', value:'CC Avenue'}
                ]}
                onChange={(opt)=>{
                  setSearch({...search, paymentmethod : opt ? opt.value : ''})
                }}
              />
            </div>}
            
            <div className="form-group">
              <button type="submit" className="flora-search-btn" onClick={()=>handlePageChange(1)}><i className="fa-solid fa-magnifying-glass"></i></button>
              <div className="order-col-download-b">
                <button type="button" className="fill-button" onClick={()=>downloadSheet()}>Download</button>
              </div>
            </div>
          </form>
        </div>
        
        <div className="table-data scroll-x-common-desktop-view">
        {fullPageLoading ? 
          <Loader/> :
          <>
            {/* Data Table */}
            <div className="table-scroll-wrapper">
            <table className="common-table order-common-wrp order-ipad-height" cellPadding="0" cellSpacing="0" align="left" width="100%">
            <thead>
                  <tr>
                   <th scope="col"><input type='checkbox' checked = {orders.filter((cc)=>cc?.checked).length == orders.length && orders.length > 0} onChange={(e)=>{
                      setOrders(orders.map((cur)=>{
                        return {
                          ...cur,checked:e.target.checked
                        }
                      }))
                   }}/></th>
                 {SelectedCouloms.includes('Order Id') &&   <th scope="col">Order Id</th>}
                 {SelectedCouloms.includes('Purchased on') &&  <th scope="col">Purchased on</th>}
                 {SelectedCouloms.includes('Delivery Date') &&  <th scope="col">Delivery Date</th>}
                 {SelectedCouloms.includes('Shipping City') &&   <th scope="col">Shipping City</th>}
                 {SelectedCouloms.includes('Shipping State') &&   <th scope="col">Shipping State</th>}
                 {SelectedCouloms.includes('Customer Email') &&   <th scope="col">Customer Email</th>}
                 {SelectedCouloms.includes('Bill To Name') &&  <th scope="col">Bill To Name</th>}
                 {SelectedCouloms.includes('Receiver Name') &&   <th scope="col">Receiver Name</th> }
                 {SelectedCouloms.includes('Sender Phone') &&   <th scope="col">Sender Phone</th>}
                 {SelectedCouloms.includes('Receiver Phone') &&   <th scope="col">Receiver Phone</th>}
                 {SelectedCouloms.includes('Occasion') &&   <th scope="col">Occasion</th>}
                 {SelectedCouloms.includes('Vendors') &&   <th scope="col">Vendors</th>}
                 {SelectedCouloms.includes('Vendor Status') &&   <th scope="col">Vendor Status</th> }
                 {SelectedCouloms.includes('Vendor Amount') &&   <th scope="col">Vendor Amount</th> }
                 {SelectedCouloms.includes('Products') &&   <th scope="col">Products</th>}
                 {SelectedCouloms.includes('Products Status') &&   <th scope="col">Products Status</th> }
                 {SelectedCouloms.includes('AWB') &&   <th scope="col">AWB</th> }
                 {SelectedCouloms.includes('Order Amount') &&   <th scope="col">Order Amount</th> }
                 {SelectedCouloms.includes('Payment Method') &&   <th scope="col">Payment Method</th>}
                 {SelectedCouloms.includes('Shipping Method') &&  <th scope="col">Shipping Method</th>}
                 {SelectedCouloms.includes('Status') &&   <th scope="col">Status</th>}
                 {SelectedCouloms.includes('Payment Id') &&   <th scope="col">Payment Id</th>}
                 {SelectedCouloms.includes('Device/Browser') &&   <th scope="col">Device/Browser</th>}
                 {SelectedCouloms.includes('Tickets') &&   <th scope="col">Tickets</th>}

                 {SelectedCouloms.includes('Action') &&  <th scope="col">Action</th>}
                   </tr>
                 </thead>
                 <tbody>
                  {
                    orders.length > 0 ? orders.map((cur, index)=>{
                      let venProd = 0
                      let ackStCount =0;
                      let disStCount = 0;
                      for (let v of cur.vendorData){
                        venProd += v.products.length
                      }
                      return (
                            <tr>
                              <td scope="col"><input type='checkbox' checked={cur?.checked} onChange={(e)=>{
                                  let arr = [...orders]
                                  arr[index] = {...cur,checked:e.target.checked}
                                  setOrders(arr)
                              }}/></td>
                            {SelectedCouloms.includes('Order Id') &&  <td data-label="Order Id">{cur?.booking_code}</td>}
                            {SelectedCouloms.includes('Purchased on') &&  <td data-label="Purchased on"><Moment format="DD/MM/YYYY h:mm A">{cur?.createDate}</Moment></td>}
                            {SelectedCouloms.includes('Delivery Date') &&  <td data-label="Delivery Date"><Moment format="DD/MM/YYYY">{cur?.DeliveryDate}</Moment></td>}
                            {SelectedCouloms.includes('Shipping City') &&  <td data-label="Shipping City">{cur?.shipping_address?.city}</td>}
                            {SelectedCouloms.includes('Shipping State') &&  <td data-label="Shipping State">{cur?.shipping_address?.state}</td>}
                            {SelectedCouloms.includes('Customer Email') &&  <td data-label="Customer Email">{cur?.userEmail}</td>}
                            {SelectedCouloms.includes('Bill To Name') &&  <td data-label="Bill To Name">{cur?.userName}</td>}
                            {SelectedCouloms.includes('Receiver Name') &&  <td data-label="Receiver Name">{cur?.shipping_address?.name && cur?.shipping_address?.name}</td>}
                            {SelectedCouloms.includes('Sender Phone') &&  <td data-label="Sender Phone">{cur?.userMobile}</td>}
                            {SelectedCouloms.includes('Receiver Phone') &&  <td data-label="Receiver Phone">{cur?.shipping_address?.telephone && cur?.shipping_address?.telephone }</td>}
                            {SelectedCouloms.includes('Occasion') &&  <td data-label="Occasion">{cur?.occasion }</td>}
                            {SelectedCouloms.includes('Vendors') && <td data-label="Vendors">{cur.vendorData.map((ven)=>{
                              return (
                                <div key={ven.vendor_id._id}>
                                <p className='order-vendor-status-bs'>{ven.vendor_id?.business_name}</p>
                              </div>
                              )
                            })}</td> }
                            {SelectedCouloms.includes('Vendor Status') && <td data-label="Vendor Status">{cur.vendorData.map((ven)=>{
                              return (
                                <>
                                {((ven.status == 'Unacknowledged' || ven.status == 'Acknowledged' || ven.status=='Out For Delivery' || ven.status=='Hold') && venProd == cur.bookingdetail.length) && <a className='fill-button small-btn-single-flora' target='_blank'
                                style={{padding:'4px'}} href={`/re-assign-order/${cur?.booking_code}?placedorderid=${ven.order_id}`}>Re-assign Order</a>}
                                <p className='order-vendor-status-bs'>{ven.status}</p>
                                </>
                              )
                            })}</td> }
                            {SelectedCouloms.includes('Vendor Amount') &&  <td data-label="Vendor Amount">{cur?.vendorData.map((i)=>{return(<><p>{i.vendor_total_order_value}<br/></p></>)}) }</td>}
                            {SelectedCouloms.includes('Products') && <td data-label="Products">{cur.vendorData.map((ven)=>{
                              return (
                                <div key={ven.vendor_id._id}>
                                {ven.products.map((product) => (
                                  <p key={product.product_id} className='order-product-name'>{product.product_name}</p>
                                ))}
                              </div>
                              )
                            })}</td> }
                            {SelectedCouloms.includes('Products Status') && <td data-label="Products Status">{cur.vendorData.map((ven)=>{
                              return (
                                <>
                                {ven.products.map((product) => (
                                  <p key={product.product_id} className='order-product-status'>
                                    {product.status ? product.status : ven.status}
                                  </p>
                                ))}
                                </>
                              )
                            })}</td> }
                            {SelectedCouloms.includes('AWB') &&  <td data-label="AWB">{cur?.vendorData.map((i)=>{return(<><p>{i.products.map((p)=>(<p> {p.AWB}</p>))}<br/></p></>)}) }</td>}
                            {SelectedCouloms.includes('Order Amount') &&  <td data-label="Order Amount">{cur?.total_payment && cur?.total_payment.toFixed(2) }</td>}
                            {SelectedCouloms.includes('Payment Method') && <td data-label="Payment Method">{cur.paymentmethod}</td>}
                            {SelectedCouloms.includes('Shipping Method') &&  <>
                            {cur.deliverySlot=='fixedTimeDelivery' ? <td data-label="Shipping Method">Fixed-Time<br/> {cur.DeliveryTime}</td>: <td data-label="Shipping Method">{(cur.deliverySlot == 'Standard Delivery' || cur.deliverySlot=='standardDelivery')? "Standard" : (cur.deliverySlot ==  'midNightDelivery' || cur.deliverySlot == 'Midnight Delivery')? "Mid-Night" : cur.deliverySlot == 'courierDelivery' ? 'Courier':""} </td>
                            }
                            </>
                            }
                            {SelectedCouloms.includes('Status') &&  <td data-label="Status">{cur.BookingStatusByAdmin}{(cur.BookingStatusByAdmin === 'Failed' && cur?.razorpayresponse) && (
                              <i className="fa fa-info-circle" aria-hidden="true" style={{marginLeft:'3px'}} onClick={() => {
                                setErrMsgArr(JSON.parse(cur.razorpayresponse)); 
                                setShowModal(true); 
                                }}></i>
                            )}{((cur.BookingStatusByAdmin=='Accepted' || cur.BookingStatusByAdmin=='To be forwarded' || cur.BookingStatusByAdmin=="Hold" || venProd != cur.bookingdetail.length) && cur.BookingStatusByAdmin !="Failed" && cur.BookingStatusByAdmin!='Test' && cur.BookingStatusByAdmin!='Cancelled' && cur.BookingStatusByAdmin!=='Refund')  && <a  target='_blank'className='fill-button small-btn-single-flora' style={{padding:'0px'}} href={`/assign-order/${cur?.booking_code}?orderid=${cur?.booking_code}`}>Assign Order</a>}</td>}
                            {SelectedCouloms.includes('Payment Id') &&  <td data-label="Payment Id">{cur?.razorpay_orderid ? cur.razorpay_orderid : cur?.paypal_orderid ? cur?.paypal_orderid: cur?.paypal_payment_id ? cur?.paypal_payment_id:''} </td>}
                            {SelectedCouloms.includes('Device/Browser') &&  <td data-label="Device/Browser">{cur?.device_name ? cur.device_name : ""} {cur?.browser_name ? `( ${cur.browser_name} )` : ""}</td>}
                            {SelectedCouloms.includes('Tickets') && Array.isArray(cur.ticketIds)? <td data-label="Tickets">{cur.ticketIds }</td>:<td data-label="Tickets"></td>}
                            {SelectedCouloms.includes('Action') &&  <td data-label="Action">
                            <TableActionsMenu
                              actions={[
                                ...(permissions.includes('editOrder') ? [{
                                  label: 'Edit',
                                  icon: 'fas fa-edit',
                                  onClick: () => {
                                    window.location.href = `/order/update/${cur.booking_code}`
                                  }
                                }] : []),
                                ...(permissions.includes('ViewOrderDetail') ? [{
                                  label: 'View',
                                  icon: 'fas fa-eye',
                                  onClick: () => {
                                    window.location.href = `/order/${cur?.booking_code}`
                                  }
                                }] : [])
                              ]}
                            />
                            </td>}
                            </tr>
                      )
                    }) : (
                      <tr>
                        <td colSpan={SelectedCouloms.length + 1} style={{textAlign: "center", padding: "20px", color: "#565656"}}>
                          No records found
                        </td>
                      </tr>
                    )
                  }
                 </tbody>
              </table>
              </div>
              <Modal className="pincode-popup-bx expert_assistance_modal" show={showModal} onHide={() => setShowModal(false)}>
              <Modal.Body >
                <div className ='err-msg-modal' >
                {errMsgArr.map((cc, index) => (
                  <p className='err-desc'> <strong>Payment ID: {cc.id} </strong> ({cc.error_description}) </p>
                ))}
                </div>
              </Modal.Body>
              </Modal>
            </>
            }
        </div>
        
        <div className="pagination-wrapper">
          <h6 className="bottom-pagination">Per Page</h6>
            <Select
              className="basic-multi-select"
              classNamePrefix="select"
              placeholder="Per page"
              menuPortalTarget={typeof window !== 'undefined' ? document.body : undefined}
              value={{label: String(PerPage), value: PerPage}}
              options={[10,20,30,50,100].map(n=>({label:String(n), value:n}))}
              onChange={(opt)=>{
                if(opt){
                  setPerPage(opt.value)
                  cookie.set('PerPage', opt.value)
                  setTimeout(()=>{
                    handlePageChange(1, opt.value)
                  },500)
                }
              }}
              isSearchable={false}
            />
          {totalItemsCount > 0 &&
          <Pagination
            hideNavigation
            activePage={activePage}
            itemsCountPerPage={PerPage}
            totalItemsCount={totalItemsCount}
            onChange={handlePageChange}
          />
          }
        </div>
      </div>
    </div>
  )
}

export default orders