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

export default function Roles(props) {
  const[showwadd, setShowadd]=useState(false)
  const[fullPageLoading, setFullPageLoading]=useState(false)
  const[activePage, setActivePage]=useState(1)
  const[totalItemsCount, setTotalItemsCount]=useState(0)
  const[Roles, setRoles]=useState(["Permission", "viewHomeTab","viewHomeDashboard","addSectionToHomepage", "deactivateSectionFromHomepage", "addMaintenanceDisclaimer","viewCustomerList","viewCustomerDetail", "editCustomerDetail","addNewCustomer","viewOrderList","ViewOrderDetail","editOrder","createOrderFromBackend","viewArchiveOrdersList","viewAllCategories","addCategory","editCategory","deleteCategory","viewAllProducts","addNewProduct",'viewProductDetail',"editProduct","deleteProduct","viewInventory","addInventory","viewListOfAbandonedCarts","viewCouponList","addNewCoupon","deactivateCoupon","downloadMasterOrdersReport","downloadFailedPaymentOrdersReport","downloadAbandonedCartsReport","downloadDiscountedOrdersReport","downloadZeroValueOrdersReport","viewAllRolesList","viewVendorsList","viewVendorDetails","editVendorDetails","addNewVendor","viewPayoutList","replyToRequestedPayout","viewDriverList","addDriver","editDriver","viewVendorTickets","replyToVendorTicket","viewAllCustomerQueries","updateCustomerQueryStatus","downloadQueriesCsv","addEditDeliveryCharges","setDeliverySettings","addOccasion","addExtraDeliveryChargesToPincode","removeExtraDeliveryChargesFromPincode","updateExtraDeliveryAmount","enableCakeOnMessage","viewFooterPageList","addPage","editPage","deletePage","viewReviews","verifyReviews","viewServicablePincodes","addNewServiceablePincode","changeBannerOnHomepage", "changeBannerOnCategoryPage", "addBlogCategory", "editBlogCategory", "addBlog", "editBlog", "viewGallery", "editemailTemplate" ])
  const[SelectedRoles, setSelectedRoles]=useState([])
  
  const[name, setName]=useState("")
  const[addDriverLoading, setAddDriverLoading]=useState(false)
  const[edit, setEdit]=useState('')
  const[AllRoles, setAllRoles]=useState([])
const router= useRouter()
  const[permissions, setPermissions] = useState('')
  useEffect(()=>{
    if(cookie.get('permissions') && cookie.get('adminToken')){

      let per=cookie.get('permissions');
      setPermissions(JSON.parse(per))
     
      if(!JSON.parse(per).includes('Permission')){
        // router.push('/404')
      }else{
        handlePageChange(1)
      }
    }else if(!cookie.get('adminToken') || !cookie.get('permissions') ){
      router.push('/admin-login')
    }
 },[])



  const addDriver = async ()=>{
    try {
      setAddDriverLoading(true)
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
      const callAddDriver = await axiosInstance.post('/admin/addRole',{modules:JSON.stringify(SelectedRoles), role_name: name, status:true})
      if(callAddDriver.status == 201){
        setShowadd(false)
        setName('')
        swal("Record Added Successfully")
        setAddDriverLoading(false)
        handlePageChange(activePage)
      } else {
        setShowadd(false)
        setName('')
        swal("Something went Wrong, Please try again")
      }
    } catch (error) {
      swal("Name or Email already Exits")
      setAddDriverLoading(false)
      console.log(error)
    }
   
    
  }
  const editDriver = async ()=>{
    try {
      setAddDriverLoading(true)
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
      const callAddDriver = await axiosInstance.post('/admin/updateRole',{modules:JSON.stringify(SelectedRoles), role_name: name, status:true, _id:edit})
      if(callAddDriver.status == 200){
        setShowadd(false)
        setName('')
        swal("Record Updated Successfully")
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
        }
   
    
  }
  

  const handlePageChange = async (page)=>{
    setActivePage(page)
    setFullPageLoading(true)
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const Roless = await axiosInstance.post('/admin/getAllRole',{})
    setAllRoles(Roless.data.data)
    setTotalItemsCount(Roless.data.count)
    setFullPageLoading(false)
  }
 
  



  return (
    <>
        <div className="page-content">
        <div className="common-table-wrap">
          <div className="header-row flora-row-common">
            <div className="heading-left-content">
              <h1>Admin Roles</h1>
            </div>
            <div className="heading-right-content">
              <button onClick={()=>setShowadd(true)} className="fill-button">Add Role</button>
            </div> 
          </div>
            <div className="table-data scroll-x-common-desktop-view admin-roles-data">
            {fullPageLoading ? 
            <Loader/> :
            <>
              <table className="common-table" cellPadding="0" cellSpacing="0" align="left" width="100%">
                <thead>
                  <tr>
                  <th scope="col">Role</th>
                  <th scope="col">Modules</th>
                  <th scope="col">Action</th>
                  </tr>
                </thead>
                <tbody>
                  
                {AllRoles?.length > 0 && AllRoles.map((cur)=>{
                  console.log(cur)
                  return (
                <tr>
                  <td data-label="Name">{cur.role_name}</td>
                  <td  data-label="Phone">{cur.modules.join(' , ')}  </td>
                <td data-label="Action">
                    <button onClick={()=>{
                      setShowadd(true)
                      setEdit(cur._id)
                      setName(cur.role_name)
                      setSelectedRoles(cur.modules)
                    }} className="text-underline">edit</button>
                  </td>
                </tr>
                  )
                })}
                
                </tbody>
              </table>
              {Roles?.length == 0 && <h2 className="no-data-table">No record found</h2>}
              </>
              }
              </div>
            </div>
          </div>
          <Modal show={showwadd} className="pincode-popup-bx expert_assistance_modal" onHide={()=>{
            setShowadd(false)
            setName('')
            setSelectedRoles([])
            setEdit("")

          }}>
          <Modal.Dialog>
            <Modal.Header closeButton>
              <Modal.Title>{edit ? "Edit Role" : "Add Role"}</Modal.Title>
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
            
            <div>
                {Roles.map((cc)=>{
                    return <><input checked={SelectedRoles.includes(cc)} type="checkbox" onChange={(e)=>{
                        if(e.target.checked){
                            setSelectedRoles([...SelectedRoles, cc])
                        } else {
                            setSelectedRoles(SelectedRoles.filter((x)=>x != cc))
                        }
                    }}/> {cc} <br/></>
                })}
            </div>

		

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