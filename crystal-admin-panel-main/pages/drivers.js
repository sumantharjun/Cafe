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
import TableActionsMenu from "@/components/ui/table-actions-menu";

// export const getServerSideProps=async(context)=>{
//   try {
//     const cookies = parse(context.req.headers.cookie || '');
//     const Drivers = await axiosInstance.post('/vendor/getDriver',{limit:20,skip:0,headers: { Authorization: `Bearer ${cookies.adminToken}`, },})
//     return{  
//              props:{Drivers:Drivers.data},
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
  const[Drivers, setDrivers]=useState([])
  const[name, setName]=useState("")
  const[mobile, setMobile]=useState("")
  const[whatsAppNo, setwhatsAppNo]=useState("")
  const[addDriverLoading, setAddDriverLoading]=useState(false)
  const[DriverStatus, setDriverStatus]=useState(true)
  const[edit, setEdit]=useState('')
  const[Vendors, setVendors]=useState([])
  const[Vendor, setVendor]=useState("")
  const[search, setSearch]=useState({
    name:"",
    mobile:"",
    status:null,
    whatsAppNo:"",
    vendor_id:""
  })
 const router= useRouter()
  const[permissions, setPermissions] = useState('')
  useEffect(()=>{
    if(cookie.get('permissions') && cookie.get('adminToken')){

      let per=cookie.get('permissions');
      setPermissions(JSON.parse(per))
      
    
      if(!JSON.parse(per).includes('viewDriverList')){
        // router.push('/404')
      }else{
        handlePageChange(1)
        GetAllVendors(1)
      }
    }else if(!cookie.get('adminToken') || !cookie.get('permissions') ){
      router.push('/admin-login')
    }
 },[])


  const addDriver = async ()=>{
    try {
      setAddDriverLoading(true)
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
      const callAddDriver = await axiosInstance.post('/admin/addDriver',{name, mobile,status:DriverStatus,whatsAppNo,vendor_id:Vendor})
      if(callAddDriver.status == 200){
        setShowadd(false)
        setName('')
        setMobile("")
        swal("Record Added Successfully")
        setAddDriverLoading(false)
        handlePageChange(activePage)
      } else {
        setShowadd(false)
        setName('')
        setMobile("")
        swal("Something went Wrong, Please try again")
      }
    } catch (error) {
      swal("Name or Email alraedy Exits")
      setAddDriverLoading(false)
      console.log(error)
    }
   
    
  }
  const editDriver = async ()=>{
    try {
      setAddDriverLoading(true)
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
      const callAddDriver = await axiosInstance.post('/admin/updateDriver',{status:DriverStatus,_id:edit, mobile, name,whatsAppNo,vendor_id:Vendor})
      if(callAddDriver.status == 200){
        setShowadd(false)
        setName('')
        setMobile("")
        setwhatsAppNo("")
        swal("Record Updated Successfully")
        setAddDriverLoading(false)
        handlePageChange(activePage)
      } else {
        setShowadd(false)
        setName('')
        setMobile("")
        swal("Something went Wrong, Please try again")
      }
    } catch (error) {
      swal("Name or Email alraedy Exits")
      setAddDriverLoading(false)
        }
   
    
  }
  const downloadSheet = async () => {
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    try {
      const response = await axiosInstance.post(`/admin/downloadDriversCsvByAdmin`,{...search});
      if (response && response.data) {
        const blob = new Blob([response.data], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = "DeliveryAgents.csv";
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        swal({
          title: "Delivery Agents sheet downloaded successfully",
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

  const handlePageChange = async (page)=>{
    setActivePage(page)
    setFullPageLoading(true)
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const Drivers = await axiosInstance.post('/admin/getDriver',{...search,limit:20,skip:(page -1)*20})
    setDrivers(Drivers.data.data)
    setTotalItemsCount(Drivers.data.count)
    setFullPageLoading(false)
  }
  const GetAllVendors = async ()=>{
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const Vendors = await axiosInstance.post('/admin/vendor/GetAllForDropdown')
    setVendors(Vendors.data.data)
  }
 



  return (
    <>
        <div className="page-content">
        <div className="common-table-wrap">
          <div className="header-row flora-row-common">
            <div className="heading-left-content">
              <h1>Delivery Agents  ({!fullPageLoading ? totalItemsCount : 'loading...'})</h1>
            </div>
            {
              permissions.includes('addDriver') &&
            <div className="heading-right-content">
              <button type='button' onClick={()=>setShowadd(true)} className="fill-button">Add Delivery Agent</button>
            </div>
            }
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
                  <th scope="col">Name</th>
                  <th scope="col">Phone</th>
                  <th scope="col">Whatsapp</th>
                  <th scope="col">Vendor</th>
                  <th scope="col">Status</th>
                  {
                    permissions.includes('editDriver') &&
                  <th scope="col">Action</th>
                  }
                  </tr>
                </thead>
                <tbody>
                <tr>
                <td> <div className="form-group"><input type="text" placeholder="Name" onChange={(e)=>{
                  setSearch({...search,name:e.target.value})
                }}/></div></td>

                <td><div className="form-group"><input type="text" placeholder="Phone" onChange={(e)=>{
                  setSearch({...search,mobile:e.target.value})
                }}/></div></td>
               
               <td> <div className="form-group"><input type="text" placeholder="Whatsapp" onChange={(e)=>{
                  setSearch({...search,whatsAppNo:e.target.value})
                }}/></div></td>
                
                
                <td><div className="form-group">
                  <select onChange={(e)=>{
                    setSearch({
                      ...search,vendor_id:e.target.value ? e.target.value : null
                    })
                  }}>
                    <option value=""> Vendor</option>
                    {Vendors.map((cur)=><option value={cur._id}>{cur?.business_name ? cur?.business_name : " "}</option>)}
                  </select>
                </div></td>
                  
                 <td> 
                <div className="form-group">
                  <select onChange={(e)=>{
                    setSearch({
                      ...search,status:e.target.value == "true" ? true  : e.target.value == "false" ? false : null
                    })
                  }}>
                    <option value={null}>Status</option>
                    <option value="true">Active</option>
                    <option value="false">In-Active</option>
                  </select>
                </div>
                </td>
                <td>
                <div className="form-group">
                  <button className="flora-search-btn"  onClick={()=>handlePageChange(1)}><i className="fa-solid fa-magnifying-glass"></i></button>
                  <button type="button" className="flora-reload-btn" onClick={()=>router.reload()}><i className="fa-solid fa-rotate-right"></i></button>
                  <div className="head-download-btn"><button type="button"  className="fill-button"  onClick={()=>downloadSheet()}>Download</button></div>
                </div>
  </td>
                </tr>
                {Drivers?.length > 0 ? Drivers.map((cur)=>{
                  console.log(cur)
                  return (
                <tr>
                  <td data-label="Name">{cur.name}</td>
                  <td  data-label="Phone">{cur.mobile}  </td>
                  <td  data-label="Whatsapp">{cur.whatsAppNo}  </td>
                  <td  data-label="Vendor">{cur.vendor_id?.business_name}  </td>
                  <td data-label="Status">
                    {cur.status ? "Active" : "InActive"}
                  {/* <Switch checked={cur.status}  onChange = {(e)=>{editDriver(e,cur._id,cur.mobile,cur.name)}}
                             disabled={false}
                              height={30}
                              width={60}
                              id="normal-switch"
                            /> */}
                  </td>
                  {
                    permissions.includes('editDriver') &&
                  <td data-label="Action">
                    <TableActionsMenu
                      actions={[
                        {
                          label: 'Edit',
                          icon: 'fas fa-edit',
                          onClick: () => {
                            setShowadd(true)
                            setEdit(cur._id)
                            setName(cur.name)
                            setMobile(cur.mobile)
                            setDriverStatus(cur.status)
                            setwhatsAppNo(cur.whatsAppNo)
                          }
                        }
                      ]}
                    />
                  </td>
                  }
                </tr>
                  )
                }) : (
                  <tr>
                    <td colSpan={permissions.includes('editDriver') ? "5" : "4"} style={{textAlign: "center", padding: "20px", color: "#565656"}}>
                      No records found
                    </td>
                  </tr>
                )}

                </tbody>
              </table>
              </form>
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
            setName('')
            setMobile("")
            setEdit("")
        setwhatsAppNo("")
        setVendor("")

          }}>
          <Modal.Dialog>
            <Modal.Header closeButton>
              <Modal.Title>{edit ? "Edit Delivery Agent" : "Add Delivery Agent"}</Modal.Title>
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
      <Form.Group className="form-group" controlId="formBasicPassword">
      <Form.Select name="userType" value={Vendor} onChange={(e)=>setVendor(e.target.value)} required>
                  <option value="">Store</option>
                  {Vendors.map((cur)=><option value={cur._id}>{cur?.business_name ? cur?.business_name : " "}</option>)}
                  
                  </Form.Select>	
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