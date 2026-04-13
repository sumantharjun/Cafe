import { useEffect, useState } from "react"

import Pagination from "react-js-pagination";
import axiosInstance from "@/axiosConfig";
import cookie from 'js-cookie';
import swal from "sweetalert";
import Loader from "@/components/loader";
import { useRouter } from "next/router";
import Modal from "react-bootstrap/Modal";
import Form from 'react-bootstrap/Form';
import Button from "react-bootstrap/Button";
 


export default function Drivers(props) {
  const[fullPageLoading, setFullPageLoading]=useState(false)
  const[activePage, setActivePage]=useState(1)
  const[totalItemsCount, setTotalItemsCount]=useState(0);
  const[Queries, setQueries]=useState([])
  const[showwadd, setShowadd]=useState(false)
  const[status, setstatus]=useState("")
  const[addDriverLoading, setAddDriverLoading]=useState(false)

  const[search, setSearch]=useState({
    business_name:"",
    phone:"",
    email:"",
    city:"",
   
  })
  const[permissions, setPermissions] =useState('')
  useEffect(()=>{
    if(cookie.get('permissions')){

      let per=cookie.get('permissions');
      setPermissions(JSON.parse(per))
      if(!JSON.parse(per).includes('viewAllCustomerQueries')){
        // router.push('/404')
      }
      else{
        handlePageChange(1)
      }
    }else{
      router.push('/admin-login')
    }

  },[])
const router=useRouter();
useEffect(()=>{
  if(!cookie.get('adminToken')){
    router.push('/admin-login')
  }

  
},[])

 
  const handlePageChange = async (page)=>{
    setActivePage(page)
    setFullPageLoading(true)
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const Queries = await axiosInstance.post('admin/getAllFeedback',{...search,limit:20,skip:(page -1)*20})
    setQueries(Queries.data.data)
    setTotalItemsCount(Queries.data.count)
    setFullPageLoading(false)
  }
  const ReplyRequestPayout = async ()=>{
    try {
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
      const response = await axiosInstance.post('/updateFeedback',{_id:showwadd, status})
      if(response.status == 200){
        setShowadd(false)
        setstatus("")
        // swal("Record Updated Successfully")
        swal({
          title: "Success!",
          text: "Status of the query has been updated",
          icon: "success",
          button:'Ok',
          timer:3000
        })
        handlePageChange(activePage)
      } else {
        setShowadd(false)
        setstatus("")
        swal("Something went Wrong, Please try again")
      }
    } catch (error) {
      console.log(error)
    }
  }

  const downloadApi = async () => {
  axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
  try {
    // Send current search filters as request body to backend API
    const response = await axiosInstance.post(`/admin/GetAllFeedbackDownloadCSV`, search, { responseType: 'blob' });

    if (response && response.data) {
      const blob = new Blob([response.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = "Queries.csv";
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      swal({
        title: "Queries downloaded successfully",
        text: "Check the downloads folder",
        icon: "success",
        timer: 3000
      });
    } else {
      swal("No CSV data found in the response");
    }
  } catch (err) {
    swal({
      title: 'Error',
      text: err.response?.data?.message || err.message,
      button: 'Ok',
      timer: 3000
    });
  }
};

 
  return (
    <>
        <div className="page-content">
        <div className="common-table-wrap">
          <div className="header-row flora-row-common">
            <div className="heading-left-content">
              <h1>Queries List ({totalItemsCount})</h1>
              
            </div>
            

          </div>
            <div className="table-filter">
              
            </div>
            <div className="table-data scroll-x-common-desktop-view">
            {fullPageLoading ? 
            <Loader/> :
            <>
             <form onSubmit={(e) => {
      e.preventDefault(); 
      handlePageChange(1); 
    }}> 
              <table className="common-table filter-top-first-row" cellPadding="0" cellSpacing="0" align="left" width="100%">
                <thead>
                  <tr>
                  <th scope="col">Date</th>
                  <th scope="col">Query ID</th>
                  <th scope="col">Order ID</th>
                  <th scope="col">Name</th>
                  <th scope="col">Phone</th>
                  <th scope="col">Email</th>
                    {/* <th scope="col">Source</th>
                   <th scope="col">Organization</th> */}
                  <th scope="col" className="que-text">Query</th>
                  {/* <th scope="col">Status</th> */}
                  {/* {
                    permissions.includes('updateCustomerQueryStatus') &&
                  <th scope="col">Action</th>
                  } */}

                  </tr>
                </thead>
                <tbody>
            

                {Queries?.length > 0 && Queries.map((cur)=>{
                  console.log(cur)
                  return (
                <tr>
                  <td data-label="Date">{cur.created_at.slice(0,10)}</td>
                  <td data-label="Name">{cur.uniqueId}</td>
                  <td data-label="Order Id">{cur.orderId}</td>
                  <td data-label="Name">{cur.name}</td>
                  <td  data-label="Phone">{cur.mobile}  </td>
                  <td  data-label="Email">{cur.email}  </td>
               
                  <td  data-label="Query" className="que-text">{cur.feedback}  </td>
                </tr>
                  )
                })}
                
                </tbody>
              </table>
              </form>
              {Queries?.length == 0 && <h2 className="no-data-table">No record found</h2>}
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
          }}>
          <Modal.Dialog>
            <Modal.Header closeButton>
              <Modal.Title>Reply Query</Modal.Title>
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
                  <option value="WIP">WIP</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Closed">Closed</option>
                  </Form.Select>	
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
   </>
  )
} 