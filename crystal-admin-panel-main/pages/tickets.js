import { useEffect, useState } from "react"
import Modal from "react-bootstrap/Modal";
import Form from 'react-bootstrap/Form';
import Button from "react-bootstrap/Button";
import Pagination from "react-js-pagination";
import axiosInstance from "@/axiosConfig";
import { parse } from 'cookie';
import cookie from 'js-cookie';
import swal from "sweetalert";
import Switch from "react-switch";
import Loader from "@/components/loader";
import { useRouter } from "next/router";

// export const getServerSideProps=async(context)=>{
//   try {
//     const cookies = parse(context.req.headers.cookie || '');
//     const Tickets = await axiosInstance.post('/vendor/getDriver',{limit:20,skip:0,headers: { Authorization: `Bearer ${cookies.adminToken}`, },})
//     return{  
//              props:{Tickets:Tickets.data},
//     }
//   } catch (error) {
//     console.log(error)
//     await cookie.remove('adminToken')
//     return {
//       redirect: {
//         destination: '/admin-login', // The route you want to navigate to
//         permanent: false, // Set this to true if the redirection is permanent
//       },
//     };
//   }
 

// }
export default function Drivers(props) {
  const[showwadd, setShowadd]=useState(false)
  const[fullPageLoading, setFullPageLoading]=useState(false)
  const[activePage, setActivePage]=useState(1)
  const[totalItemsCount, setTotalItemsCount]=useState(0)
  const[Tickets, setTickets]=useState([])
  const[order_id, setorder_id]=useState("")
  const[Vendors, setVendors]=useState([])
  const[ResponseRemarks, setResponseRemarks]=useState("")
  const[status, setstatus]=useState("")
  const router= useRouter()
  const[addDriverLoading, setAddDriverLoading]=useState(false)
  const[search, setSearch]=useState({
    dateFrom:"",
    dateTo:"",
    status:null,
    remarks:"",
    reason:"",
    vendor_id:"",
    ticketId:"",
    shippingMethod:""
  })
const[permissions, setPermissions] =useState('')
  useEffect(()=>{
    if(cookie.get('permissions') && cookie.get('adminToken')){

      let per=cookie.get('permissions');
      setPermissions(JSON.parse(per))
      if(!JSON.parse(per).includes('viewVendorTickets')){
        // router.push('/404')
      }
      else{
        handlePageChange(1)
        GetAllVendors()
      }
    }
    else{
      router.push('/admin-login')
    }

  },[])
  
  const ReplyRequestPayout = async ()=>{
    try {
      if(!status){
        swal('You did not select a status');
        return
      }
      else{

        setAddDriverLoading(true)
        axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
        const response = await axiosInstance.post('/admin/vendor/ticket/update',{_id:showwadd,response_remarks:ResponseRemarks,status})
        if(response.status == 200){
          setShowadd(false)
          setResponseRemarks("")
          setstatus("")
          // swal("Record Updated Successfully")
          swal({
            title: "Success!",
            text: "Ticket's status has been updated",
            icon: "success",
            button: "OK",
            timer:3000
          })
          setAddDriverLoading(false)
          handlePageChange(activePage)
        } else {
          setShowadd(false)
          setResponseRemarks("")
          setstatus("")
          swal("Something went Wrong, Please try again")
        }
      }
    } catch (error) {
      // swal("Name or Email alraedy Exits")
      swal({
        title: "Error!",
        text:'Please try again later',
        icon: "warning",
        button: "OK",
        timer:3000
      })
      setAddDriverLoading(false)
      console.log(error)
    }
   
    
  }
 
  const handlePageChange = async (page)=>{
    setActivePage(page)
    setFullPageLoading(true)
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const Drivers = await axiosInstance.post('/admin/vendor/ticket/All',{...search,limit:20,skip:(page -1)*20})
    setTickets(Drivers.data.data)
    setTotalItemsCount(Drivers.data.count)
    setFullPageLoading(false)
  }
  const GetAllVendors = async ()=>{
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const Vendors = await axiosInstance.post('/admin/vendor/GetAllForDropdown')
    setVendors(Vendors.data.data)
  }
 
  const downloadApi= async ()=>{
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
try{
  const response = await axiosInstance.post(`/admin/vendor/DownloadTicketCsv`,{...search});
  // console.log("88888", response.data)
  if (response && response.data) {
    const blob = new Blob([response.data], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = "Tickets.csv";
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    swal({
      title: "Tickets downloaded, successfully",
      text: "Check the downloads folder",
      icon: "success",
      timer:3000
    })
  } else {
    swal("No CSV data found in the response");
  }

}catch(err){
  console.log("44444 ", err)
swal({
  title:'Error',
  text:err.response.data.message,
  button:'Ok',
  timer:3000
})
}
    
  }


  return (
    <>
        <div className="page-content">
        <div className="common-table-wrap">
          <div className="header-row flora-row-common">
            <div className="heading-left-content">
              <h1>Tickets  ({!fullPageLoading ? totalItemsCount : 'loading...'})</h1>
            </div>
            {/* <div className="heading-right-content">
              <button onClick={()=>setShowadd(true)} className="fill-button">Raise a ticket</button>
            </div>  */}
            
          </div>
           
            <div className="table-data scroll-x-common-desktop-view tickets-table-filt">
            {fullPageLoading ? 
            <Loader/> :
            <>
             <form onSubmit={(e) => {
      e.preventDefault(); 
      handlePageChange(1); 
    }}> 
              <table className="common-table filter-top-first-row tick-table" cellPadding="0" cellSpacing="0" align="left" width="100%">
                <thead>
                  <tr>
                  <th scope="col">Date</th>
                  <th scope="col">Time</th>
                  <th scope="col">Vendor</th>
                  {/* <th scope="col">Shipping Method</th> */}
                  <th scope="col">Ticket Id</th>
                  <th scope="col">Order Id</th>
                  <th scope="col">Reason</th>
                  <th scope="col">Comment</th>
                  <th scope="col">Extra Price</th>
                  <th scope="col">Response</th>
                  <th scope="col">Status</th>
                  {
                    permissions.includes('replyToVendorTicket')&&
                  <th scope="col">Action</th>
                  }
                  </tr>
                </thead>
                <tbody>

                <tr>
                <td>
                    <div className="form-group"><input type="date" placeholder="dateFrom" onChange={(e)=>{
                  setSearch({...search,dateFrom:e.target.value})
                }}/></div>
                  <div className="form-group"><input type="date" placeholder="dateTo" onChange={(e)=>{
                  setSearch({...search,dateTo:e.target.value})
                }}/></div>
                </td>
               
                <td></td>
                
                <td> 
                  {/* <div className="form-group ticket-multi-select"> */}
                  <div className="form-group">
                  <select 
                  onChange={(e)=>{
                    setSearch({
                      ...search,vendor_id:e.target.value != "" ? e.target.value : ""
                    })
                  }}
                  // multiple
                  // onChange={(e) => {
                  //   const selectedOptions = Array.from(e.target.selectedOptions, (option) => option.value);
                  //   setSearch({
                  //     ...search,vendor_id:selectedOptions!= "" ? selectedOptions : ""
                  //   });
                  // }}
                  >
                    <option value="">Select Vendor</option>
                    {Vendors.map((ven)=><option value={ven._id}>{ven.business_name}</option>)}
                  </select>
                </div>
                </td>
                {/* <td> 
                  <div className="form-group"><input type="text" placeholder="Shipping Method" onChange={(e)=>{
                  setSearch({...search,shippingMethod:e.target.value})
                }}/></div>
                </td> */}

                <td> 
                  <div className="form-group"><input type="text" placeholder="Ticket Id" onChange={(e)=>{
                  setSearch({...search,ticketId:e.target.value})
                }}/></div>
                </td>
                <td> <div className="form-group"><input type="text" placeholder="Order Id" onChange={(e)=>{
                  setSearch({...search,order_id:e.target.value})
                }}/></div></td>
                <td>
                  {/* <div className="form-group ticket-multi-select"> */}
                  <div className="form-group">
                  <select
                  onChange={(e)=>{setSearch({
                    ...search,
                    reason:e.target.value
                  })}}
    // multiple
    // onChange={(e) => {
    //   const selectedOptions = Array.from(e.target.selectedOptions, (option) => option.value);
    //   setSearch({
    //     ...search,
    //     reason: selectedOptions,
    //   });
    // }}
  >
                   <option value="">Reason</option>
                    
                    <option value="Product (Out Of Stock)">Product (Out Of Stock)</option>
                    <option value="Product (Colour Not Available)">Product (Colour Not Available)</option>
                    <option value="Address (Incomplete Address)">Address (Incomplete Address)</option>
                    <option value="Address (Landmark Not Provided)">Address (Landmark Not Provided)</option>
                    <option value="Address (Incorrect Address)">Address (Incorrect Address)</option>
                    <option value="Customer (Receiver Not Responding)">Customer (Receiver Not Responding)</option>
                    {/* <option value="Customer (Receiver Not Responding)">Customer (Receiver Not Responding)</option> */}
                    <option value="Customer (House Locked)">Customer (House Locked)</option>
                    <option value="Price (Extra Charges)">Price (Extra Charges)</option>
                    <option value="Others">Others</option>
                  </select>
                </div>
                </td>
                <td></td>
                <td></td>
                <td></td>
                    <td>{/* <div className="form-group"><input type="text" placeholder="Remark" onChange={(e)=>{
                  setSearch({...search,remark:e.target.value})
                }}/></div> */}
                <div className="form-group">
                  <select onChange={(e)=>{
                    setSearch({
                      ...search,status:e.target.value ? e.target.value : null
                    })
                  }}>
                   <option value={null}>Status</option>
                    <option value="Open">Open</option>
                    <option value="WIP">WIP</option>
                    <option value="Check Now">Check Now</option>
                    <option value="Closed">Closed</option>
                    <option value="Approved">Approved</option>
                  </select>
                </div></td>
                    <td><div className="form-group"><button className="flora-search-btn"  onClick={()=>handlePageChange(1)}><i class="fa-solid fa-magnifying-glass"></i></button>
                <button type="button" className="flora-reload-btn" onClick={()=>router.reload()}><i class="fa-solid fa-rotate-right"></i></button>
                <div className="heading-right-content head-download-btn"><button type="button"  className="fill-button"  onClick={()=>downloadApi()}>Download</button></div>
  </div></td>

                
               
               
                 
                  
                
                
                </tr>


                  
                {Tickets?.length > 0 && Tickets.map((cur)=>{
                  let recordDate = new Date(cur.created_at)
                  const day = recordDate.getDate().toString().padStart(2, '0');
                  const month = (recordDate.getMonth() + 1).toString().padStart(2, '0'); // Months are zero-based
                 const year = recordDate.getFullYear();
                  return (
                <tr>
                  <td data-label="Date">{`${day}/${month}/${year}`}</td>
                  <td data-label="Time">{`${new Date(cur.created_at).getHours()} : ${new Date(cur.created_at).getMinutes()}`}</td>
                  <td  data-label="Vendor">{cur?.vendor_id.business_name}  </td>
                  {/* <td  data-label="Shipping Method">{cur?.ticketId}  </td> */}
                  <td  data-label="Ticket Id">{cur?.ticketId}  </td>
                  <td  data-label="Order Id">{cur.order_id}  </td>
                  <td  data-label="Reason">{cur.reason}  </td>
                  <td data-label="Comment">{cur?.remarks}<br/> </td>
                  <td  data-label="Extra Amount">{cur?.extraAmount && cur?.extraAmount}  </td>
                  <td data-label="Response">{cur.response_remarks}</td>
                  <td  data-label="Status">{cur.status}  </td>
                  
                     {
                      permissions.includes('replyToVendorTicket')&&
                      <td data-label="Action">
                        <button onClick={()=>{
                          setShowadd(cur._id)
                        }} className="text-underline">Reply</button>
                      </td>
                  }
                  
                </tr>
                  )
                })}
                
                </tbody>
              </table>
              </form>
              {Tickets?.length == 0 && <h6 className="no-data-table">No tickets have been raised</h6>}
              </>
              }
              </div>
            </div>
            {totalItemsCount > 0 &&
            <Pagination
                    hideNavigation
                    activePage={activePage}
                    itemsCountPerPage={20}
                    totalItemsCount={totalItemsCount}
                    onChange={handlePageChange}
                  />}
          </div>
          <Modal show={showwadd} className="pincode-popup-bx expert_assistance_modal" onHide={()=>{
            setShowadd(false)
            setstatus('')
            setResponseRemarks("")
          }}>
          <Modal.Dialog>
            <Modal.Header closeButton>
              <Modal.Title>Reply ticket</Modal.Title>
            </Modal.Header>
            <Modal.Body>
            <Form onSubmit={(e)=>{
              e.preventDefault()
              ReplyRequestPayout()
            }}>
      <Form.Group className="form-group" controlId="formBasicPassword">
      <Form.Select name="userType" value={status} onChange={(e)=>setstatus(e.target.value)} required>
      <option value={null}>Status</option>
                  <option value="Open">Open</option>
                  <option value="Wip">Wip</option>
                  <option value="Check Now">Check Now</option>
                  <option value="Closed">Closed</option>
                  <option value="Approved">Approved</option>
                  </Form.Select>	
          </Form.Group>
			<Form.Group className="form-group" controlId="formBasicPassword">
				<Form.Control as="textarea" placeholder="Response" required value={ResponseRemarks} onChange={(e)=>setResponseRemarks(e.target.value)}/>
			</Form.Group>
            <Form.Group className="form-group" controlId="form-submit">
			<Button variant="primary" type='submit' disabled={addDriverLoading} className="fill-button" style={{width:"100%"}}>
        {addDriverLoading ? "Submitting" : "Submit"}
			</Button>
            </Form.Group>
			</Form>
            </Modal.Body>
          </Modal.Dialog>
        </Modal>
          <footer></footer>
   </>
  )
} 