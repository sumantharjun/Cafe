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
import Moment from "react-moment";
import TableActionsMenu from "@/components/ui/table-actions-menu";

 


export default function Drivers(props) {
  const[PerPage,setPerPage] = useState(20)
  const[showwadd, setShowadd]=useState(false)
  const[fullPageLoading, setFullPageLoading]=useState(false)
  const[activePage, setActivePage]=useState(1)
  const[totalItemsCount, setTotalItemsCount]=useState(0)
  const[Drivers, setDrivers]=useState([])
  const[name, setName]=useState("")
  const[mobile, setMobile]=useState("")
  const[whatsAppNo, setwhatsAppNo]=useState("")
  const[addDriverLoading, setAddDriverLoading]=useState(false)
  const[DriverStatus, setDriverStatus]=useState(true)
  const[edit, setEdit]=useState('')
  const[Vendors, setVendors]=useState([])
  const[search, setSearch]=useState({
    business_name:"",
    phone:"",
    email:"",
    city:"",
    AvailablePincode:""
   
  })

const router=useRouter();
const[permissions, setPermissions] =useState('')
  useEffect(()=>{
    setPerPage(cookie.get('PerPage') ? cookie.get('PerPage') : 20)
    if(cookie.get('permissions') && cookie.get('adminToken')){

      let per=cookie.get('permissions');
      setPermissions(JSON.parse(per))
      if(!JSON.parse(per).includes('viewVendorsList')){
        // router.push('/404')
        handlePageChange(1)

      }
      else{
        handlePageChange(1)
      }
    }
    else{
      router.push('/admin-login')
    }

  },[])



  const addVendor = async ()=>{
    try {
          setAddDriverLoading(true);
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
      router.push('/add-vendor');
      setAddDriverLoading(false);

    } catch (error) {
      swal("Error", error)
      setAddDriverLoading(false)
      console.log(error)
    }
       
  }
  

  const downloadSheet = async () => {
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    try {
      const response = await axiosInstance.post(`/downloadVendorsCsvByAdmin`,{...search});
      if (response && response.data) {
        const blob = new Blob([response.data], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = "Vendors.csv";
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        swal({
          title: "Vendors downloaded, successfully",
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

 
  

  const handlePageChange = async (page, count)=>{
    let perrpage = count ? count : cookie.get('PerPage') ? cookie.get('PerPage') : PerPage
    setActivePage(page)
    setFullPageLoading(true)
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const Vendors = await axiosInstance.post('/admin/vendor/GetAll',{...search,limit:page*perrpage,skip:(page -1)*perrpage})
    console.log("1111111111111111111 ", Vendors)
    setVendors(Vendors.data.data)
    setTotalItemsCount(Vendors.data.count)
    setFullPageLoading(false)
  }
  
  

  const handleEdit= async (id)=>{
    console.log("Redirected to edit page with vendor id ", id);
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    // const Vendors = await axiosInstance.post('/admin/vendor/UpdateVendor', {vendor_id:id});
    console.log("2222222", Vendors);
    router.push(`/vendor/edit/${id}`)
      }

const handleView = async (id , business_name) =>{
  console.log(" Entered handleview function with vendor Id ", id);
  axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
   router.push(`/vendor/${id}`);
   }
// console.log("4444444", permissions)
  return (
    <>
 
        <div className="page-content">
    
        <div className="common-table-wrap">
          <div className="header-row flora-row-common">
            <div className="heading-left-content">
              <h1>Stores List ({!fullPageLoading ? totalItemsCount : 'loading...'})</h1>
            </div>
         
            <div className="heading-right-content" style={{justifyContent:'right'}}>
              <button onClick={addVendor} className="fill-button" >Add Store</button>
            </div> 
            
          </div>
           
            <div className="table-data filter-top-first-row scroll-x-common-desktop-view">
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
                  <th scope="col">ID</th>
                  <th scope="col">Store Name</th>
                  <th scope="col">Phone</th>
                  <th scope="col">Email</th>
                  <th scope="col">City</th>
                  {/* <th scope="col">Age</th> */}
                  <th scope="col">Status</th>
                  <th scope="col"></th>
                  <th scope="col">Action</th>
                  </tr>
                </thead>
                <tbody>
                <tr>
                <td></td>
                <td><div className="form-group"><input type="text" placeholder="Name" onChange={(e)=>{
                  setSearch({...search,business_name:e.target.value})
                }}/></div></td>
                <td><div className="form-group"><input type="text" placeholder="Phone" onChange={(e)=>{
                  setSearch({...search,phone:e.target.value})
                }}/></div></td>
                <td><div className="form-group"><input type="text" placeholder="Email" onChange={(e)=>{
                  setSearch({...search,email:e.target.value})
                }}/></div></td> 
                <td><div className="form-group"><input type="text" placeholder="City" onChange={(e)=>{
                  setSearch({...search,city:e.target.value})
                }}/></div></td>
                {/* <td></td> */}
                <td><div className="form-group"><select  onChange={(e)=> setSearch({
                ...search,
                status :e.target.value
              })}>
                <option value=''>Status</option>
            <option value='Active'>Active</option>
            <option value='Inactive'>In-active</option>
            <option value='Barred'>Barred</option>
            </select></div></td>


                <td><div className="form-group"><input type="text" placeholder="Deliverable Pincode" onChange={(e)=>{
                  setSearch({...search,AvailablePincode:e.target.value})
                }}/></div></td>
                 <td>
                <div className="form-group">
                  <button  className="flora-search-btn" onClick={()=>handlePageChange(1)}><i className="fa-solid fa-magnifying-glass"></i></button>
                  <button type="button" className="flora-reload-btn" onClick={()=>router.reload()}><i className="fa-solid fa-rotate-right"></i></button>
                  <div className="head-download-btn"><button type="button"  className="fill-button"  onClick={()=>downloadSheet()}>Download</button></div>
                </div></td>
                </tr>


               
                {Vendors?.length > 0 && Vendors.map((cur)=>{
                  console.log(cur)
                  return (
                <tr>
                  <td data-label="ID">{cur.vendor_unique_id}</td>
                  <td data-label="Name">{cur.business_name}</td>
                  <td  data-label="Phone">{cur.phone}  </td>
                  <td  data-label="Email">{cur.email}  </td>
                 
                  <td  data-label="Vendor">{cur.city}  </td>
                  {/* <td  data-label="Age"> <Moment format="MMMM Do YYYY">{cur.created_at}</Moment>  </td> */}
                  <td  data-label="Status">{cur.status}  </td>
                  <td></td>
                  <td data-label="Action">
                    <TableActionsMenu
                      actions={[
                        ...(permissions.includes('editVendorDetails') ? [{
                          label: 'Edit',
                          icon: 'fas fa-edit',
                          onClick: () => handleEdit(cur._id)
                        }] : []),
                        ...(permissions.includes('viewVendorDetails') ? [{
                          label: 'View',
                          icon: 'fas fa-eye',
                          onClick: () => handleView(cur._id, cur.business_name)
                        }] : [])
                      ]}
                    />
                  </td>
                </tr>
                  )
                })}
                
                </tbody>
              </table>
              </form>
              {Vendors?.length == 0 && <h2 className="no-data-table">No record found</h2>}
              </>
              }
              </div>
            </div>

{
   permissions.includes('viewVendorsList') && <div>  <h6 className="bottom-pagination">Per Page</h6>
   <select className="bottom-number-pagination" value={PerPage} onChange={(e)=>{
     setPerPage(e.target.value)
     cookie.set('PerPage', e.target.value)
     setTimeout(()=>{
     handlePageChange(1, e.target.value)
     },500)
     }}>
     <option value='20'>20</option>
     <option value='30'>30</option>
     <option value='50'>50</option>
     <option value='100'>100</option>
              <option value='200'>200</option>
              <option value='500'>500</option>
              <option value='1000'>1000</option>
   </select>
   {totalItemsCount > 0 &&
   <Pagination
           hideNavigation
           activePage={activePage}
           itemsCountPerPage={PerPage}
           totalItemsCount={totalItemsCount}
           onChange={handlePageChange}
         />}</div>
}
          
          </div>
    
          <Modal show={showwadd} className="pincode-popup-bx expert_assistance_modal" onHide={()=>{
            setShowadd(false)
            setName('')
            setMobile("")
            setEdit("")
        setwhatsAppNo("")

          }}>
          <Modal.Dialog>
            <Modal.Header closeButton>
              <Modal.Title>{edit ? "Edit Delivery Boy" : "Add Delivery Boy"}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
            <Form onSubmit={(e)=>{
              e.preventDefault()
              if(edit){
                editDriver()
              } else {
                addDriver()
              }
            }}>
			<Form.Group className="form-group" controlId="formBasicEmail">
      <Form.Label>Name</Form.Label>
				<Form.Control type="text" placeholder="Name*" value={name} required onChange={(e)=>setName(e.target.value)}/>
			</Form.Group>

			<Form.Group className="form-group" controlId="formBasicPassword">
      <Form.Label>Mobile</Form.Label>
				<Form.Control type="number" 
        inputMode="numeric"
        pattern="[0-9]{10}"
        placeholder="Mobile Number*"
        required
        onChange={(e) => setMobile(e.target.value)}
        onInput={(e) => {const value = e.target.value;
          if (!/^\d{10}$/.test(value)) {
            e.target.setCustomValidity("Please enter a 10-digit mobile number.");
          } else {
            e.target.setCustomValidity("");
          }
         }}
         value={mobile} 
        />
			</Form.Group>
      <Form.Group className="form-group" controlId="formBasicPassword">
      <Form.Label>Mobile</Form.Label>
				<Form.Control type="number" 
        inputMode="numeric"
        pattern="[0-9]{10}"
        placeholder="Whatsapp Number*"
        required
        onChange={(e) => setwhatsAppNo(e.target.value)}
        onInput={(e) => {const value = e.target.value;
          if (!/^\d{10}$/.test(value)) {
            e.target.setCustomValidity("Please enter a 10-digit mobile number.");
          } else {
            e.target.setCustomValidity("");
          }
         }}
         value={whatsAppNo} 
        />
			</Form.Group>
      <Switch checked={DriverStatus}
      onChange = {()=>{setDriverStatus(!DriverStatus)}}
                              disabled={false}
                              height={20}
                              width={40}
                              id="normal-switch"
                            />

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