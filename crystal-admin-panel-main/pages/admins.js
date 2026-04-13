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
import Moment from "react-moment";
import { useRouter } from "next/router";
import TableActionsMenu from "@/components/ui/table-actions-menu";

export default function Admins(props) {
  const[showwadd, setShowadd]=useState(false)
  const[fullPageLoading, setFullPageLoading]=useState(false)
  const[activePage, setActivePage]=useState(1)
  const[totalItemsCount, setTotalItemsCount]=useState(0)
  const[Admins, setAdmins]=useState([])
  const[SelectedAdmins, setSelectedAdmins]=useState([])
    const[PerPage,setPerPage] = useState(20)
  const[name, setName]=useState("")
  const[email, setemail]=useState("")
  const[mobile, setmobile]=useState("")
  const[password, setpassword]=useState("")
  const[role, setrole]=useState("")
const[userStatus, setUserStatus]= useState(true)

  const[addDriverLoading, setAddDriverLoading]=useState(false)
  const[edit, setEdit]=useState('')
  const[Roles, setRoles]=useState([])

  const[permissions, setPermissions] =useState('')

  const[search, setSearch]=useState({
    user_role:"",
    status:null
   
  })
  const router=useRouter()
  useEffect(()=>{
    if(cookie.get('permissions') && cookie.get('adminToken')){

      let per=cookie.get('permissions');
      setPermissions(JSON.parse(per))
      if(!JSON.parse(per).includes('Permission')){
        // router.push('/404')
        handlePageChange(1)
    handlePageChange2()

      }
      else{
        handlePageChange(1)
    handlePageChange2()
      }
    }else{
      router.push('/admin-login')
    }

  },[])

  useEffect(()=>{
    if(!cookie.get('adminToken')){
      router.push('/admin-login')
    }
  
  },[])
  const addDriver = async ()=>{
    try {
      setAddDriverLoading(true)
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
      const callAddDriver = await axiosInstance.post('admin/adminAddOne',{
        "username": name,
        "email": email,
        "mobile": mobile,
        "password": password,
        "user_role": role,
        "status": userStatus,
    })
      if(callAddDriver.status == 201){
        setShowadd(false)
        setName('')
        setpassword("")
        setmobile('')
        setrole('')
        setemail('')
        swal("Record Added Successfully")
        setAddDriverLoading(false)
        handlePageChange(activePage)
      } else {
        setShowadd(false)
        setName('')
        setpassword("")
        setmobile('')
        setrole('')
        setemail('')
        swal("Something went Wrong, Please try again")
      }
    } catch (error) {
      // swal("Name or Email alraedy Exits")
      console.log("6666", error)
      let err= Object.values(error.response.data.data[0])[0]
      // console.log("7777777", err)
      swal({
        title:'Error',
        text:err,
        button:'Ok'
      })
      setAddDriverLoading(false)
      // console.log(error)
    }
   
    
  }
  const editDriver = async ()=>{
    try {
      setAddDriverLoading(true)
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
      const callAddDriver = await axiosInstance.post('admin/updateAdmin',{
        "username": name,
        "email": email,
        "mobile": mobile,
        "password": password,
        "user_role": role,
        "status": userStatus,
        "_id": edit
    })
      if(callAddDriver.status == 200){
        setShowadd(false)
        setEdit('')
        setName('')
        setpassword("")
        setmobile('')
        setrole('')
        setemail('')
        swal("Record Updated Successfully")
        setAddDriverLoading(false)
        handlePageChange(activePage)
      } else {
        setShowadd(false)
        setEdit('')
        setName('')
        setpassword("")
        setmobile('')
        setrole('')
        setemail('')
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
    const Adminss = await axiosInstance.post('admin/adminGetAll',{...search,limit:20,skip:(page -1)*20})
    setAdmins(Adminss.data.data)
    setTotalItemsCount(Adminss.data.count)
    setFullPageLoading(false)
  }
  const handlePageChange2 = async ()=>{
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const Adminss = await axiosInstance.post('/admin/getAllRole',{})
    setRoles(Adminss.data.data)
  }
  const deleteUser = async (id)=>{
    setFullPageLoading(true)
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    await axiosInstance.post('admin/adminDeleteOne',{_id:id})
    swal("Record Deleted")
    handlePageChange(1)
  }
 
  



  return (
    <>
        <div className="page-content">
        <div className="common-table-wrap">
          <div className="header-row flora-row-common">
            <div className="heading-left-content">
              <h1>Admins ({totalItemsCount})</h1>
            </div>
            <div className="heading-right-content">
              <button onClick={()=>setShowadd(true)} className="fill-button">Add Admin</button>
            </div> 
          </div>
            <div className="table-data scroll-x-common-desktop-view">
            {fullPageLoading ? 
            <Loader/> :
            <>
          
              <table className="common-table filter-top-first-row" cellPadding="0" cellSpacing="0" align="left" width="100%">
                <thead>
                  <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Role</th>
                  <th scope="col">Email</th>
                  <th scope="col">Mobile</th>
                  <th scope="col">Created At</th>
                  <th scope="col">Status</th>

                  <th scope="col">Action</th>
                  </tr>
                </thead>
                <tbody>
                
                <tr>
                <td></td>
                <td><div className="form-group">
                <select id="user_role" name="user_role" onChange={(e)=>{
                  setSearch({
                    ...search,user_role:e.target.value ? e.target.value : null
                  })
                }}>
                <option value="">Select Role</option>
               {
                Roles.map((r)=>{
                  return (<option value={r._id}>{r.role_name}</option>)
                })
               }
              {/* Add more options */}
            </select>
                </div></td>
               <td> </td>
                 <td></td>
               <td> </td>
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
                
                 <td> <div className="form-group"><button className="flora-search-btn" type="button" onClick={()=>handlePageChange(1)}><i class="fa-solid fa-magnifying-glass"></i></button>
                <button type="button" className="flora-reload-btn" onClick={()=>router.reload()}><i class="fa-solid fa-rotate-right"></i></button>
  </div>  </td>
               
                </tr>
              
                {Admins?.length > 0 && Admins.map((cur)=>{
                  return (
                <tr>
                  <td data-label="Name">{cur.username}</td>
                  <td data-label="Role">{cur.user_role.role_name}</td>
                  <td data-label="Name">{cur.email}</td>
                  <td data-label="Name">{cur.mobile}</td>
                  <td data-label="Name"><Moment format='DD/MM/YYYY'>{cur.created_at}</Moment></td>

                  <td data-label="Status">
                    {cur.status ? "Active" : "InActive"}
                  {/* <Switch checked={cur.status}  onChange = {(e)=>{editDriver(e,cur._id,cur.mobile,cur.name)}}
                             disabled={false}
                              height={30}
                              width={60}
                              id="normal-switch"
                            /> */}
                  </td>
                <td data-label="Action">
                  <TableActionsMenu
                    actions={[
                      {
                        label: 'Edit',
                        icon: 'fas fa-edit',
                        onClick: () => {
                          setShowadd(true)
                          setEdit(cur._id)
                          setName(cur.username)
                          setpassword(cur.password)
                          setmobile(cur.mobile)
                          setrole(cur.user_role._id)
                          setemail(cur.email)
                        }
                      }
                    ]}
                  />
                  </td>
                </tr>
                  )
                })}
                
                </tbody>
              </table>
        
              {Admins?.length == 0 && <h2 className="no-data-table">No record found</h2>}
              </>
              }
              </div>
            </div>
          </div>
          <Modal show={showwadd} className="pincode-popup-bx expert_assistance_modal" onHide={()=>{
            setShowadd(false)
            setName('')
            setpassword("")
            setmobile('')
            setrole('')
            setemail('')

          }}>
          <Modal.Dialog>
            <Modal.Header closeButton>
              <Modal.Title>{edit ? "Edit User" : "Add User"}</Modal.Title>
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
            <Form.Group className="form-group select-form-box" controlId="formBasicRole">
      <Form.Label>Role</Form.Label>
				<select value={role} onChange={(e)=>{
                    setrole(e.target.value)
                }}>
                    <option value=''>Select Role</option>
                    {Roles.map((cc)=>{
                       return <option value={cc._id}>{cc.role_name}</option>
                    })}
                </select>
			</Form.Group>
            <Form.Group className="form-group" controlId="formBasicEmail">
      <Form.Label>Email</Form.Label>
				<Form.Control type="text" placeholder="Email*" required value={email} onChange={(e)=>setemail(e.target.value)}/>
			</Form.Group>
            <Form.Group className="form-group" controlId="formBasicEmail">
      <Form.Label>Mobile</Form.Label>
				<Form.Control type="text" placeholder="Mobile" value={mobile} onChange={(e)=>setmobile(e.target.value)}/>
			</Form.Group>
            <Form.Group className="form-group" controlId="formBasicEmail">
      <Form.Label>Password</Form.Label>
				<Form.Control type="text" placeholder="Password*" required value={password} onChange={(e)=>setpassword(e.target.value)}/>
			</Form.Group>

      <Switch checked={userStatus}
      onChange = {()=>{setUserStatus(!userStatus)}}
                              disabled={false}
                              height={20}
                              width={40}
                              id="normal-switch"
                            />
            
            <Form.Group className="form-group" controlId="form-submit" style={{marginTop: '20px'}}>
			<Button variant="primary" type='submit' disabled={addDriverLoading} className="fill-button" style={{width:"100%"}}>
        {addDriverLoading ? "Submitting" : "Submit"}
			</Button>
            </Form.Group>
			</Form>
            </Modal.Body>
          </Modal.Dialog>
        </Modal>
          <footer> {totalItemsCount > 0 &&
            <Pagination
                    hideNavigation
                    activePage={activePage}
                    itemsCountPerPage={20}
                    totalItemsCount={totalItemsCount}
                    onChange={handlePageChange}
                  />}</footer>
   </>
  )
} 