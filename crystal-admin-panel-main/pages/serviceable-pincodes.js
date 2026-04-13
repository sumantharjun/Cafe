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
export default function Drivers(props) {
  const[showwadd, setShowadd]=useState(false)
  const[fullPageLoading, setFullPageLoading]=useState(false)
  const[activePage, setActivePage]=useState(1)
  const[totalItemsCount, setTotalItemsCount]=useState(0)
  const[Drivers, setDrivers]=useState([])
  const[name, setName]=useState("")
  const[city, setCity]=useState("")
  const[state, setState]=useState("")
  const[total, setTotal]=useState("")
  const[addDriverLoading, setAddDriverLoading]=useState(false)
  const [indianStates, setIndianStates] = useState([
    "Andhra Pradesh",
    "Arunachal Pradesh",
    "Assam",
    "Bihar",
    "Chhattisgarh",
    "Goa",
    "Gujarat",
    "Haryana",
    "Himachal Pradesh",
    "Jammu & Kashmir",
    "Jharkhand",
    "Karnataka",
    "Kerala",
    "Madhya Pradesh",
    "Maharashtra",
    "Manipur",
    "Meghalaya",
    "Mizoram",
    "Nagaland",
    "Odisha",
    "Punjab",
    "Rajasthan",
    "Sikkim",
    "Tamil Nadu",
    "Telangana",
    "Tripura",
    "Uttar Pradesh",
    "Uttarakhand",
    "West Bengal",
    "Andaman and Nicobar Islands",
    "Chandigarh",
    "Dadra and Nagar Haveli",
    "Daman and Diu",
    "Lakshadweep",
    "Delhi",
    "Puducherry"
  ]);
  const router=useRouter();
  const[permissions, setPermissions] = useState('')
 
  useEffect(()=>{
    if(cookie.get('permissions')){

      let per=cookie.get('permissions');
      setPermissions(JSON.parse(per))
      
     
      if(!JSON.parse(per).includes('viewServicablePincodes')){
        // router.push('/404')
        handlePageChange(1)

      }else{
        handlePageChange(1)
      }
    }else{
      router.push('/admin-login')
    }
  },[])


  const addDriver = async ()=>{
    try {
      setAddDriverLoading(true)
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
      const callAddDriver = await axiosInstance.post('/pincode',{pincode:name, status:true, city,state})
      if(callAddDriver.status == 200 || callAddDriver.status == 201){
        setShowadd(false)
        setName('')
        setCity('')
        setState('')
        swal("Record Added Successfully")
        setAddDriverLoading(false)
        handlePageChange(activePage)
      } else {
        setShowadd(false)
        setName('')
        swal("Something went Wrong, Please try again")
      }
    } catch (error) {
      swal("Name or Email alraedy Exits")
      setAddDriverLoading(false)
      // console.log(error)
    }
   
    
  }
  const deleteBlog = async (_id)=>{
    try{
      swal({
        title: "Delete Pincode",
        text: "Are you sure?",
        icon: "warning",
        buttons: {
          confirm: {
            text: "Yes",
            value: true,
            visible: true,
            className: "",
            closeModal: true,
          },
          cancel: {
            text: "No",
            value: false,
            visible: true,
            className: "back-swal-btn",
            closeModal: true,
          },
        },
        dangerMode: true,
      }).then(async(willDelete)=>{
        if(willDelete){
          setFullPageLoading(true)
          axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
          await axiosInstance.post(`/pincodeRemove/${_id}`)
          swal({
            title:'Success',
            text:`Pincode has been deleted`,
            timer:3000,
            icon:'success',
            button:'Ok'
          })
          handlePageChange(activePage)
        }
      })

      
    }catch(err){
      swal({
        title:'Error',
        text:'Product could not be deleted',
        type:'error',
        timer:3000,
        button:'Ok'
      })
      // handlePageChange(activePage)
    }
  }
  

  const handlePageChange = async (page)=>{
    setActivePage(page)
    setFullPageLoading(true)
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const Drivers = await axiosInstance.get('/pincode')
    setDrivers(Drivers.data.data)
    setTotalItemsCount(Drivers.data.count)
    setFullPageLoading(false)
    setTotal(Drivers.data.data.length)
  }

 

  const getPincodeInfo = async(pin)=>{
    const Response = await axiosInstance.post(`/zipinfo`,{pincode:pin})
    if(Response.status == 200 && Response.data.data.PostOffice?.length > 0){
        let pininfo = Response.data.data.PostOffice[0]
        setCity(pininfo.Taluk)
        setState(pininfo.State)
    }
    
    }


    const downloadSheet = async ()=>{
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
      try{
        const response = await axiosInstance.post(`/pincode/downloadSheet`);
        // console.log("88888", response.data)
        if (response && response.data) {
          const blob = new Blob([response.data], { type: 'text/csv' });
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = "Serviceable-pincodes.csv";
          document.body.appendChild(a);
          a.click();
          window.URL.revokeObjectURL(url);
          swal({
            title: "Serviceable pincodes' sheet downloaded, successfully",
            text: "Check the downloads folder",
            icon: "success",
            timer:3000
          })
        } else {
          swal("No CSV data found in the response");
        }
      
      }catch(err){
      swal({
        title:'Error',
        text:err.response.data.message,
        button:'Ok',
        timer:3000
      })
      }
    }

    const downloadVendorPin = async ( )=>{
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
      try{
        const response = await axiosInstance.get(`/pincode/napin`);
        // console.log("88888", response.data)
        if (response && response.data) {
          const blob = new Blob([response.data], { type: 'text/csv' });
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = "Vendor-pincodes.csv";
          document.body.appendChild(a);
          a.click();
          window.URL.revokeObjectURL(url);
          swal({
            title: "Vendor pincodes' sheet downloaded, successfully",
            text: "Check the downloads folder",
            icon: "success",
            timer:3000
          })
        } else {
          swal("No CSV data found in the response");
        }
      
      }catch(err){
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
          <div className="header-row flora-row-common serice-pincodeheading">
            <div className="heading-left-content">
              <h1>Pincodes ({total ? total : 'loading...'})</h1>
            </div>
            <div className="heading-right-content">
            {/* <button onClick={downloadVendorPin} className="fill-button "><i class="fa-solid fa-download"></i> Vendors' Pin</button>
              <button onClick={downloadSheet} className="fill-button flora-left-gap"><i class="fa-solid fa-download"></i> Serviceable Pin</button> */}
              {/* {
                permissions.includes('addNewServiceablePincode') && */}
              <button onClick={()=>setShowadd(true)} className="fill-button flora-left-gap">Add Pin</button>
              {/* } */}
            </div> 
          </div>
            <div className="table-data">
            {fullPageLoading ? 
            <Loader/> :
            <>
              <table className="common-table" cellPadding="0" cellSpacing="0" align="left" width="100%">
                <thead>
                  <tr>
                  <th scope="col">Pincode</th>
                  <th scope="col">City</th>
                  <th scope="col">State</th>
                  <th scope="col">Action</th>


                  </tr>
                </thead>
                <tbody>
                  
                {Drivers?.length > 0 ? Drivers.map((cur)=>{
                  // console.log(cur)
                  return (
                <tr>
                  <td data-label="Pincode">{cur.pincode}</td>
                  <td data-label="City">{cur.city}</td>
                  <td data-label="State">{cur.state}</td>
                  <td data-label="Action">
                    <TableActionsMenu
                      actions={[
                        {
                          label: 'Delete',
                          icon: 'fas fa-trash',
                          onClick: () => deleteBlog(cur._id),
                          className: 'text-danger'
                        }
                      ]}
                    />
                  </td>
                </tr>
                  )
                }) : (
                  <tr>
                    <td colSpan="4" style={{textAlign: "center", padding: "20px", color: "#565656"}}>
                      No records found
                    </td>
                  </tr>
                )}

                </tbody>
              </table>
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

          }}>
          <Modal.Dialog>
            <Modal.Header closeButton>
              <Modal.Title>Add Pincode</Modal.Title>
            </Modal.Header>
            <Modal.Body>
            <Form onSubmit={(e)=>{
              e.preventDefault()
              if(name.length != 6){
                swal("Invalid Pincode")
                return
              }
                addDriver()
            }}>
			<Form.Group className="form-group" controlId="formBasicEmail">
      <Form.Label>Pincode</Form.Label>
				<Form.Control type="number" placeholder="Pincode*" value={name} required onChange={(e)=>{
          if(e.target.value.length == 6){
            getPincodeInfo(e.target.value)
          }
          setName(e.target.value)}}/>
			</Form.Group>
      <Form.Group className="form-group" controlId="formBasicEmail">
      <Form.Label>City</Form.Label>
				<Form.Control type="text" placeholder="City" value={city}  onChange={(e)=>setCity(e.target.value)}/>
			</Form.Group>
      <Form.Group className="form-group" controlId="formBasicPassword">
<Form.Select name="state" value={state} onChange={(e)=>setState(e.target.value)} required>
        <option value=""> State</option>
        {indianStates.map((sta)=><option value={sta}>{sta}</option>)}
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
          <footer></footer>
   </>
  )
} 