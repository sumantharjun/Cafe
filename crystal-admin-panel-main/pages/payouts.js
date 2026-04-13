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
import Link from "next/link";
import url from "@/config";

// export const getServerSideProps=async(context)=>{
//   try {
//     const cookies = parse(context.req.headers.cookie || '');
//     const Payouts = await axiosInstance.post('/vendor/getDriver',{limit:20,skip:0,headers: { Authorization: `Bearer ${cookies.adminToken}`, },})
//     return{  
//              props:{Payouts:Payouts.data},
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
export default function Payouts(props) {
  const[showwadd, setShowadd]=useState(false)
  const[showReplyModal, setShowReplyModal]= useState(false);
  const[fullPageLoading, setFullPageLoading]=useState(false)
  const[activePage, setActivePage]=useState(1)
  const[totalItemsCount, setTotalItemsCount]=useState(0)
  const[Payouts, setPayouts]=useState([])
  const[Vendors, setVendors]=useState([])
   const[ResponseRemarks, setResponseRemarks]=useState("")
  const[status, setstatus]=useState("")
  const[Amount, setAmount]=useState("")
  const[session, setsession]=useState("")
  const[adminUpload, setAdminUpload]=useState("")
  const[cancelReason, setCancelReason]= useState("")
  const[order_nos, setorder_nos]=useState("")
  const[Remark, setRemark]=useState("")
  const router= useRouter()
  const[addDriverLoading, setAddDriverLoading]=useState(false)
  const[search, setSearch]=useState({
    dateFrom:"",
    dateTo:"",
    status:null,
    session:"",
    vendor_id:""
  })
  const[MonthYear, setMonthYear]=useState(['January 2022', 'February 2022', 'March 2022', 'April 2022', 'May 2022', 'June 2022', 'July 2022', 'August 2022', 'September 2022', 'October 2022', 'November 2022', 'December 2022', 'January 2023', 'February 2023', 'March 2023', 'April 2023', 'May 2023', 'June 2023', 'July 2023', 'August 2023', 'September 2023', 'October 2023', 'November 2023', 'December 2023', 'January 2024', 'February 2024', 'March 2024', 'April 2024', 'May 2024', 'June 2024', 'July 2024', 'August 2024', 'September 2024', 'October 2024', 'November 2024', 'December 2024'])

 const[permissions, setPermissions] = useState('')
 useEffect(()=>{
  if(cookie.get('permissions')){

    let per=cookie.get('permissions');
    setPermissions(JSON.parse(per))
    
  
    if(!JSON.parse(per).includes('viewPayoutList')){
      // router.push('/404')
    }
  }else{
    router.push('/admin-login')
  }
},[])
  const ReplyToRequestedPayout = async ()=>{
    try {
      if(!status){
        swal('Status not selected')
        return
      }
      setAddDriverLoading(true);
      let replyToPayoutData= new FormData();
      replyToPayoutData.append("delayCancelReason",cancelReason );
      replyToPayoutData.append("status",status );
      replyToPayoutData.append("txnDetail", ResponseRemarks)
      replyToPayoutData.append("adminUpload", adminUpload)
      replyToPayoutData.append("_id", showReplyModal)

      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
      const response = await axiosInstance.post('/admin/payout/Update',replyToPayoutData)
      if(response.status == 200){
        setShowReplyModal(false)
        setResponseRemarks("")
        setstatus("")
        // swal("Record Updated Successfully")
        swal({
          title: "Success!",
          text: "The payout's status has been updated",
          icon: "success",
          button: "OK",
          timer:3000
        
        })
        setAddDriverLoading(false)
        handlePageChange(activePage)
      } else {
        setShowReplyModal(false)
        setResponseRemarks("")
        setstatus("")
        swal("Something went Wrong, Please try again")
      }
    } catch (error) {
      setAddDriverLoading(false)
      // swal("Name or Email already Exits")
      console.log(error)
    }
   
    
  }

 
 
  const handlePageChange = async (page)=>{
    setActivePage(page)
    setFullPageLoading(true)
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const Payouts = await axiosInstance.post('/admin/payout/All',{...search,limit:20,skip:(page -1)*20})
    setPayouts(Payouts.data.data)
    setTotalItemsCount(Payouts.data.count)
    setFullPageLoading(false)
  }
  const GetAllVendors = async ()=>{
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const Vendors = await axiosInstance.post('/admin/vendor/GetAllForDropdown')
    setVendors(Vendors.data.data)
  }
  useEffect(()=>{
    if(!cookie.get('adminToken')){
      router.push('/admin-login')
    }
    handlePageChange(1)
    GetAllVendors()
  },[])

 
    const handleDownload = (cur) => {
      fetch(`${url}/upload/${cur.documents[0]}`)
        .then((response) => response.blob())
        .then((blob) => {
          const url = window.URL.createObjectURL(new Blob([blob]));
          const link = document.createElement('a');
          link.href = url;
          link.setAttribute('download', `${cur.documents[0].split('.')[0]}.pdf`);
          // Set a default filename
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        })
        .catch((error) => console.error('Error downloading file:', error));
    };
    const handleDownloadAdmin = (cur) =>{
      fetch(`${url}/upload/${cur.adminUpload}`)
      .then((response) => response.blob())
      .then((blob) => {
        const url = window.URL.createObjectURL(new Blob([blob]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `${cur.adminUpload.split('.')[0]}.pdf`);
        // Set a default filename
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      })
      .catch((error) => console.error('Error downloading file:', error));
    }

  return (
   
    <>
    
        <div className="page-content">
        <div className="common-table-wrap">
          <div className="header-row flora-row-common">
            <div className="heading-left-content">
              <h1>Payouts({!fullPageLoading ? totalItemsCount : 'loading...'})</h1>
            </div>
           
          </div>
            <div className="table-filter">
              <form className="filter-data-box">
                
              <div className="form-group"><input type="date" placeholder="dateFrom" onChange={(e)=>{
                setSearch({...search,dateFrom:e.target.value})
              }}/></div>
              <div className="form-group"><input type="date" placeholder="dateTo" onChange={(e)=>{
                setSearch({...search,dateTo:e.target.value})
              }}/></div>
              <div className="form-group">
                <select onChange={(e)=>{
                  setSearch({
                    ...search,vendor_id:e.target.value ? e.target.value : null
                  })
                }}>
                  <option value=""> Vendor</option>
                  {Vendors.map((cur)=><option value={cur._id}>{cur?.business_name ? cur?.business_name : " "}</option>)}
                </select>
              </div>
                <div className="form-group">
                <select onChange={(e)=>{
                  setSearch({
                    ...search,session:e.target.value ? e.target.value : null
                  })
                }}>
                  <option value=""> Month/Year</option>
                  {MonthYear.map((cur)=><option value={cur}>{cur}</option>)}
                </select>
              </div>
              <div className="form-group">
                <select onChange={(e)=>{
                  setSearch({
                    ...search,status:e.target.value ? e.target.value : null
                  })
                 
                }}>
                  <option value="">Status</option>
                  <option value="Paid">Paid</option>
                  <option value="Pending">Pending</option>
                  <option value="On Hold">On Hold</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
              <div className="form-group"><button  onClick={()=>handlePageChange(1)}><i class="fa-solid fa-magnifying-glass"></i></button>
              <button type="button" onClick={()=>router.reload()}><i class="fa-solid fa-rotate-right"></i></button>
</div>
              </form>
            </div>
            <div className="table-data scroll-x-common-desktop-view">
            {fullPageLoading ? 
            <Loader/> :
            <>
               <form onSubmit={(e) => {
      e.preventDefault(); 
      handlePageChange(1); 
    }}>  
              <table className="common-table" cellPadding="0" cellSpacing="0" align="left" width="100%">
                <thead>
                  <tr>
                  <th scope="col">Date</th>
                  <th scope="col">Month/Year</th>
                  <th scope="col">Vendor Name</th>
                  <th scope="col">No of Order</th>
                  <th scope="col">Vendor Remark</th>
                  <th scope="col">Admin Response</th>
                  <th scope="col">Amount</th>
                  <th scope="col">Status</th>
                  {/* <th scope="col">Vendor Attachment</th> */}
                  <th scope="col">Admin Attachment</th>
                  {
                    permissions.includes('replyToRequestedPayout') &&
                  <th scope="col">Action</th>
                  }
                  </tr>
                </thead>
                <tbody>
                  
                {Payouts?.length > 0 && Payouts.map((cur)=>{
                  let recordDate = new Date(cur.created_at)
                  const day = recordDate.getDate().toString().padStart(2, '0');
                  const month = (recordDate.getMonth() + 1).toString().padStart(2, '0'); // Months are zero-based
                 const year = recordDate.getFullYear();
                  return (
                <tr>
                  <td data-label="Date">{`${day}/${month}/${year}`}</td>
                  <td  data-label="Month/Year">{cur.session}  </td>
                  <td  data-label="Vendor Name">{cur.vendor_id.business_name}  </td>
                  <td  data-label="No of Order">{cur.order_nos}  </td>
                  <td  data-label="Vendor Remark" className="payout-remark">{cur.remark}  {cur.documents.length >0 && (
    <div className="payout-attach-box">
      <button className="payout-attach-icon" onClick={() => handleDownload(cur)}>
        <i className="fa-solid fa-paperclip"></i>
      </button>
    </div>
  )} </td>
                  <td  data-label="Admin Response" className="payout-response">{cur.txnDetail ? cur.txnDetail : cur.delayCancelReason && cur.delayCancelReason }  </td>
                  <td  data-label="Amount">{cur.amount.toLocaleString('en-IN', { style: 'currency', currency: 'INR' }).replace('₹', '₹ ')}  </td>
                  <td  data-label="Status">{cur.status}  </td>
                 
                   {
cur.adminUpload ?
//                   <td  data-label="Attachment">         
//                  <a href={`${url}/upload/${cur.documents[0]}`} target="_blank"> <i class="fa-solid fa-paperclip"  ></i></a>
         
//  </td>
 <td data-label="Admin Attachment" className="payout-attach-box">
      <button className="payout-attach-icon" onClick={()=>handleDownloadAdmin(cur)}>
        <i className="fa-solid fa-paperclip"></i>
      </button>
    </td>
 :
 <td></td>
                  }
                   {
                    permissions.includes('replyToRequestedPayout') &&
                   <td data-label="Action">
                    <button onClick={()=>{
                      setShowReplyModal(cur._id)
                      setstatus(cur.status)
                      setCancelReason(cur.delayCancelReason)
                    }} className="text-underline">Reply</button>
                  </td>
                   }
                </tr>
                  )
                })}
                
                </tbody>
              </table>
              </form>
              {Payouts?.length == 0 && <h6 className="no-data-table">No record found</h6>}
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
       
        <Modal show={showReplyModal} className="pincode-popup-bx expert_assistance_modal" onHide={()=>{
            setShowReplyModal(false)
            setstatus('')
            setResponseRemarks("")
            setAdminUpload("")
            setCancelReason("")
          }}>
          <Modal.Dialog>
            <Modal.Header closeButton>
              <Modal.Title>Payout Reply</Modal.Title>
            </Modal.Header>
            <Modal.Body>
            <Form onSubmit={(e)=>{
              e.preventDefault()
              ReplyToRequestedPayout()
            }}>
      <Form.Group className="form-group" controlId="formBasicPassword">
      <Form.Select name="userType" value={status} onChange={(e)=>setstatus(e.target.value)} required>
                  <option value="Pending"> Status</option>
                {status != 'Cancelled' && <option value="Paid">Paid</option>}  
                 { (status !='Cancelled' && status !='Paid') && <option value="On Hold">On Hold</option>}
                  {status != 'Paid' && <option value="Cancelled">Cancelled</option>}
                  </Form.Select>	
          </Form.Group>
          {
            status==='Cancelled' && <Form.Group className="form-group" controlId="formBasicPassword">
            <Form.Control as="textarea" placeholder="Reason for cancellation" required value={cancelReason} onChange={(e)=>setCancelReason(e.target.value)}/>
          </Form.Group>
          }
           {
            status==='On Hold' && <Form.Group className="form-group" controlId="formBasicPassword">
            <Form.Control as="textarea" placeholder="Reason for holding the payment" required value={cancelReason} onChange={(e)=>setCancelReason(e.target.value)}/>
          </Form.Group>
          }
          {
            status==='Paid' &&
            <Form.Group className="form-group" controlId="formBasicPassword">
              <Form.Control as="textarea" placeholder="Remarks.." required value={ResponseRemarks} onChange={(e)=>setResponseRemarks(e.target.value)}/>
            </Form.Group>
          }
      <Form.Group className="form-group" controlId="formBasicEmail">
				<Form.Control type="file" placeholder="Upload Document"   onChange={(e)=>setAdminUpload(e.target.files[0])}/>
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