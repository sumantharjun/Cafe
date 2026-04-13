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
import Moment from 'react-moment';
import { useRouter } from "next/router";
import JSXStyle from "styled-jsx/style";
import TableActionsMenu from "@/components/ui/table-actions-menu";


// export const getServerSideProps=async(context)=>{
//   try {
//     const cookies = parse(context.req.headers.cookie || '');
//     const Customers = await axiosInstance.post('/admin/AdminUsersGetAll',{limit:20,skip:0,headers: { Authorization: `Bearer ${cookies.adminToken}`, },})
//     return{  
//              props:{Customers:Customers.data},
//     }
//   } catch (error) {
//     console.log(error)
//     return {
//       redirect: {
//         destination: '/admin-login', 
//         permanent: false,
//       },
//     };
//   }
 

// }
export default function Drivers(props) {
  const[showwadd, setShowadd]=useState(false)
  const[isEdit, setIsEdit]=useState(false)
  const[fullPageLoading, setFullPageLoading]=useState(false)
  const[activePage, setActivePage]=useState(1)
  const[totalItemsCount, setTotalItemsCount]=useState(0)
  const[Customers, setCustomers]=useState([])
  const[permissions, setPermissions] = useState('');
  const[Customer, setCustomer]=useState({
    adminID:cookie.get("adminID"),
    user_type:"",
    name:"",
    email:"",
    status:"",
    contactNumber:"",
    SendWelcomeEmail:"",
    gst_number:"",
    password:""
  })
  const[addLoading, setAddLoading]=useState(false)
  const[search, setSearch]=useState({
    user_type:"",
    name:"",
    email:"",
    contactNumber:"",
  })
  const router= useRouter()
  const handlePageChange = async (page)=>{
    setActivePage(page)
    setFullPageLoading(true)

    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const Drivers = await axiosInstance.post('/admin/AdminUsersGetAll',{...search,limit:20,skip:(page -1)*20})
    setCustomers(Drivers.data.data)
    setTotalItemsCount(Drivers.data.count)
    setFullPageLoading(false)
  }

  useEffect(()=>{
    if(cookie.get('permissions') && cookie.get('adminToken')){

      let per=cookie.get('permissions');
      setPermissions(JSON.parse(per))
  
      if(!JSON.parse(per).includes('viewCustomerList')){
        // router.push('/404')
      }else{
        handlePageChange(1)
      }
    }else if(!cookie.get('permissions') || !cookie.get('adminToken')){
      router.push('/admin-login')
    }
    

  },[])

 
  const callAddEdit = async ()=>{
    console.log("entered")
    try {
        setAddLoading(true)
        axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
        let str = '/admin/userCreateByAdmin'
        if(isEdit){
            str = "/admin/userUpdateByAdmin"
        }
        const callAdd = await axiosInstance.post(str,{...Customer,user_id:isEdit, adminID:cookie.get("adminID")})
        if(callAdd.status == 200){
          setShowadd(false)
          setCustomer({
            adminID:cookie.get("adminID"),
            user_type:"",
            name:"",
            email:"",
            status:"",
            contactNumber:"",
            SendWelcomeEmail:"",
            gst_number:"",
            password:""
          })
         
          swal({
            title: "Success",
            text: `Customer ${isEdit ? "Updated" : " Added"}`,
            icon: "success",
            timer:2000
          })
          setAddLoading(false)
          handlePageChange(activePage)
        } else {
          setShowadd(false)
          swal("Something went Wrong, Please try again")
        }
      } catch (error) {
       
        swal({
          title: "Customer could not be added",
          text: "Name or Email already Exits",
          timer: 2000,
          icon: "warning",
           dangerMode: true,
        });
        setAddLoading(false)
        console.log(error)
      }
  }
 

const handleView = async (userId)=>{
  console.log("4444", userId)
  axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
   router.push(`/customer/${userId}`);
}

const downloadApi= async ()=>{
  axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
try{
const response = await axiosInstance.post(`/admin/DownloadCustomersCsv`,{...search});
// console.log("88888", response.data)
if (response && response.data) {
  const blob = new Blob([response.data], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = "Customers.csv";
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  swal({
    title: "Customers downloaded, successfully",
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
// text:err.response.data.message,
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
              <h1>Customers ({totalItemsCount})</h1>
            </div>
{
  permissions.includes('addNewCustomer') && 
            <div className="heading-right-content">
              <button onClick={()=>setShowadd(true)} className="fill-button">Add Customer</button>
            </div> 
}
          </div>
           
            <div className="table-data scroll-x-common-desktop-view">
            
              {/* <form onSubmit={(e)=>{
               
                e.preventDefault()
                
                handlePageChange(1)
                
              }}> */}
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
                  {/* <th scope="col">Customer ID</th> */}
                  <th scope="col">Mobile</th>
                  <th scope="col">Email</th>
                  <th scope="col">Group</th>
                  <th scope="col">Last Order Date</th>
                  <th scope="col">Joining Date</th>
                  <th scope="col">Total Orders</th>
                  <th scope="col">Life Time Value</th>
                  <th scope="col">Action</th>

                  </tr>
                </thead>
                <tbody>
           
                  <tr>
                    <td> 
                      <div className="form-group"><input type="text" placeholder="Name" onChange={(e)=>{
                setSearch({...search,name:e.target.value})
              }}/></div>
              </td>
                    <td>
                    <div className="form-group"><input type="number" placeholder="Phone" onChange={(e)=>{
                setSearch({...search,contactNumber:e.target.value})
              }}/></div>
                    </td>
                    <td>
                    <div className="form-group"><input type="email" placeholder="Email" onChange={(e)=>{
                setSearch({...search,email:e.target.value})
              }}/></div>
                    </td>
                    <td>
                    <div className="form-group">
                <select onChange={(e)=>{
                  setSearch({
                    ...search,user_type:e.target.value ? e.target.value : null
                  })
                }}>
                 <option value=""> Customer Group</option>
                  <option value="General"> General</option>
                  {/* <option value="Wholesale">Wholesale</option> */}
                  <option value="Corporate"> Corporate</option>
                  <option value="Vendor">Vendor</option>
                </select>
              </div>
                    </td>
                    <td>
                    <div className="form-group"><input type="date" placeholder="Last Order Date" onChange={(e)=>{
                  setSearch({...search,lastOrderDate:e.target.value})
                }}/></div>
                    </td>
                    <td>
                    <div className="form-group"><input type="date" placeholder="Joining Date" onChange={(e)=>{
                  setSearch({...search,joiningDate:e.target.value})
                }}/></div>
                </td>


                    <td></td>
                    <td></td>
                    <td>
                      <div className="form-group">
                        <button  className="flora-search-btn" onClick={()=>handlePageChange(1)}><i class="fa-solid fa-magnifying-glass"></i></button>
                        <button type="button" className="flora-reload-btn" onClick={()=>router.reload()}><i class="fa-solid fa-rotate-right"></i></button>
                        <div className="heading-right-content head-download-btn"><button type="button"  className="fill-button"  onClick={()=>downloadApi()}>Download</button></div>

                      </div>
                    </td>
                  </tr>
                 
                {Customers?.length > 0 ? Customers.map((cur)=>{
                  return (

                <tr>
                  <td  data-label="Name">{cur.user.name}  </td>
                  <td  data-label="Mobile">{cur.user.contactNumber}  </td>
                  <td  data-label="Email">{cur.user.email}  </td>
                  <td  data-label="Type">{cur.user.user_type}  </td>
                  <td  data-label="Previous Order Date">{cur.user.LastOrderDate!=null ?<Moment format="DD/MM/YYYY">{cur.user.LastOrderDate}</Moment>:'No order yet'  }</td>
                  <td  data-label="Joining Date"><Moment format="DD/MM/YYYY">{cur.user.created_at}</Moment>  </td>
                  <td  data-label="Total Orders">{cur.totalOrder}  </td>
                  <td  data-label="Total Amount Spent">{cur.totalAmount}  </td>
                  <td data-label="Action">
                    <TableActionsMenu
                      actions={[
                        ...(permissions.includes('editCustomerDetail') ? [{
                          label: 'Edit',
                          icon: 'fas fa-edit',
                          onClick: () => {
                            setIsEdit(cur.user._id)
                            setCustomer({...Customer,...cur.user})
                            setShowadd(true)
                          }
                        }] : []),
                        ...(permissions.includes('viewCustomerDetail') ? [{
                          label: 'View',
                          icon: 'fas fa-eye',
                          onClick: () => {
                            router.push(`/customer/${cur.user._id}`)
                          }
                        }] : [])
                      ]}
                    />
                  </td>
                </tr>
                  )
                }) : (
                  <tr>
                    <td colSpan="9" style={{textAlign: "center", padding: "20px", color: "#565656"}}>
                      No records found
                    </td>
                  </tr>
                )}

                </tbody>
              </table>
              </form>
              </>
              }
              {/* </form> */}
             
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
            setIsEdit(false)
           setCustomer({
            adminID:cookie.get("adminID"), 
            user_type:"",
            name:"",
            email:"",
            status:"",
            contactNumber:"",
            SendWelcomeEmail:"",
            gst_number:"",
            password:""
           })
          }}>
          <Modal.Dialog>
            <Modal.Header closeButton>
              <Modal.Title>{isEdit ? "Edit Customer" : "Add Customer"}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
            <Form onSubmit={(e)=>{
              e.preventDefault()
                callAddEdit()
            }}>
                <Form.Group className="form-group" controlId="formBasicEmail">
				<Form.Control type="text" placeholder="Name*" value={Customer.name} required onChange={(e)=>{
                    setCustomer({
                        ...Customer,name:e.target.value
                    })
                }}/>
			</Form.Group>
            <Form.Group className="form-group" controlId="formBasicEmail">
				<Form.Control type="email" placeholder="Email*" value={Customer.email} required onChange={(e)=>{
                    setCustomer({
                        ...Customer,email:e.target.value
                    })
                }}/>
			</Form.Group>
      <Form.Group className="form-group" controlId="formBasicEmail">
				<Form.Control type="text" placeholder="Password" value={Customer.password} onChange={(e)=>{
                    setCustomer({
                        ...Customer,password:e.target.value
                    })
                }}/>
			</Form.Group>
            <Form.Group className="form-group" controlId="formBasicPassword">
				{/* <Form.Control type="number" 
                 inputMode="numeric"
                  pattern="[0-9]{10}"
                 placeholder="Phone*"
                required
                 onChange={(e) => {
            setCustomer({
                ...Customer,contactNumber:e.target.value
            })
        }}
        onInput={(e) => {const value = e.target.value;
          if (!/^\d{10}$/.test(value)) {
            e.target.setCustomValidity("Please enter a 10-digit mobile number.");
          } else {
            e.target.setCustomValidity("");
          }
         }}
         value={Customer.contactNumber} 
        /> */}
        	<Form.Control type="text"
            placeholder="Number"
                required
                 onChange={(e) => {
            setCustomer({
                ...Customer,contactNumber:e.target.value
            })
        }}
         value={Customer.contactNumber} 
        />
			</Form.Group>
      <Form.Group className="form-group" controlId="formBasicPassword">
      <Form.Select name="userType" value={Customer.user_type} onChange={(e)=>{
        setCustomer({
            ...Customer,user_type:e.target.value
        })
      }} required>
                  <option value=""> User Type(Group)</option>
                  <option value="General"> General</option>
                  {/* <option value="Wholesale">Wholesale</option> */}
                  <option value="Corporate"> Corporate</option>
                  <option value="Vendor">Vendor</option>
                  </Form.Select>	
          </Form.Group>

          
			{Customer.user_type === 'Vendor' || Customer.user_type === 'Corporate' ? (
  <Form.Group className="form-group" controlId="formBasicEmail">
    <Form.Control
      type="text"
      placeholder="GST Number"
      value={Customer.gst_number}
      onChange={(e) => {
        setCustomer({
          ...Customer,
          gst_number: e.target.value,
        });
      }}
    />
  </Form.Group>
) : null}
            <Switch checked={Customer.status} onChange = {(e)=>{setCustomer({
                        ...Customer,status:e
                    })}} disabled={false} height={30}
                              width={60}
                              id="normal-switch"
                            />
            <Form.Group className="form-group" controlId="form-submit">
			<Button variant="primary"  disabled={addLoading} className="fill-button" type='submit'
      style={{width:"100%"}}>
        {addLoading ? "Submitting" : "Submit"}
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