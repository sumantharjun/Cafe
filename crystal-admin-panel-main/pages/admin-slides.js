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
import url from "@/config";
import { useRouter } from "next/router";


export default function Categories(props) {
    const router = useRouter()
  const[showwadd, setShowadd]=useState(false)
  const[isEdit, setIsEdit]=useState(false)
  const[fullPageLoading, setFullPageLoading]=useState(false)
  const[activePage, setActivePage]=useState(1)
  const[totalItemsCount, setTotalItemsCount]=useState(0)
  const[Categories, setCategories]=useState([])
  const[Banner, setBanner]=useState({
    adminID:cookie.get("adminID"),
    Banner_name:"",
    priority:"",
    parent:"",
    banner:"",
    icon:"",
    meta_title:"",
    meta_keyword:"",
    meta_desc:"",
    status:"",
    ShowInHeader:""
  })
  const[addLoading, setAddLoading]=useState(false)
  const[search, setSearch]=useState({
    Banner_name:"",
    status:"",
  })
  const handlePageChange = async (page)=>{
    setActivePage(page)
    setFullPageLoading(true)
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const Cat = await axiosInstance.get('/admin/getAllBanner',{...search,limit:page,skip:(page -1)*20})
    setCategories(Cat.data.data)
    setTotalItemsCount(Cat.data.count)
    setFullPageLoading(false)
  }
  const callAddEdit = async ()=>{
    try {
        setAddLoading(true)
        var requestData = new FormData();
        requestData.append("priority", Banner.priority);
        requestData.append("banner", Banner.banner);
        requestData.append("icon", Banner.icon);
        requestData.append("link", Banner.link);
        requestData.append("status", Banner.status);
        if(isEdit){
           requestData.append("id", isEdit);
         }

        axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
        let str = '/admin/createBanner'
        if(isEdit){
            str = "/admin/updateBanner"
        }
        const callAdd = await axiosInstance.post(str,requestData)
        if(callAdd.status == 200 || callAdd.status == 201){
          setShowadd(false)
          setBanner({
            adminID:cookie.get("adminID"),
            priority:"",
            banner:"",
            icon:"",
            link:"",
            status:"",
          })
          swal(`Record ${isEdit ? "Updated" : " Added"} Successfully`)
          setAddLoading(false)
          handlePageChange(activePage)
        } else {
          setShowadd(false)
          swal("Something went Wrong, Please try again")
        }
      } catch (error) {
        swal("Name or Email alraedy Exits")
        setAddLoading(false)
        console.log(error)
      }
  }
  useEffect(()=>{
    if(!cookie.get('adminToken')){
      router.push('/admin-login')
    }
    handlePageChange(1)
  },[])

  const UpdateStatus = async (_id, status)=>{
    setFullPageLoading(true)
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    await axiosInstance.patch('/productfi/updateStatus',{
      method: 'patch', 
      data: {product_id:_id,status}
    })
    handlePageChange(activePage)
  }

  return (
    <>
        <div className="page-content">
        <div className="common-table-wrap">
          <div className="header-row flora-row-common">
            <div className="heading-left-content">
              <h1>Sliders</h1>
            </div>
            <div className="heading-right-content">
              <button onClick={()=>setShowadd(true)} className="fill-button">Add Slider</button>
            </div> 
          </div>
            <div className="table-data">
            {fullPageLoading ? 
            <Loader/> :
            <>
              <table className="common-table" cellPadding="0" cellSpacing="0" align="left" width="100%">
                <thead>
                  <tr>
                  <th scope="col">Banner</th>
                  <th scope="col">Priority</th>
                  <th scope="col">Status</th>
                  <th scope="col">Action</th>
                  </tr>
                </thead>
                <tbody>
                  
                {Categories?.length > 0 && Categories.map((cur)=>{
                  return (
                <tr>
                  <td  data-label="Banner">{cur.banner ? <img src={`${url}/upload/${cur.banner}`} style={{maxHeight:"100px"}}></img> : "N/A"}  </td>
                  <td  data-label="Priority">{cur?.rank}  </td>
                  <td  data-label="Status"> {
                    cur.status ? "Active" :"In-Active"
                  }
                      </td>
                  <td data-label="Action">
                    <button onClick={()=>{
                      setIsEdit(cur._id)
                      setBanner({...Banner,...cur})
                      setShowadd(true)
                    }} className="text-underline">edit</button>
                  </td>
                </tr>
                  )
                })}
                
                </tbody>
              </table>
              {Categories?.length == 0 && <h6 className="no-data-table">No record found</h6>}
              </>
              }
              </div>
            </div>
          </div>
          <Modal show={showwadd} className="pincode-popup-bx expert_assistance_modal" onHide={()=>{
            setShowadd(false)
            setIsEdit(false)
           setBanner({
            adminID:cookie.get("adminID"),
             Banner_name:"",
          priority:"",
             parent:"",
    banner:"",
    icon:"",
    meta_title:"",
    meta_keyword:"",
    meta_desc:"",
    status:"",
    ShowInHeader:""
           })
          }}>
          <Modal.Dialog>
            <Modal.Header closeButton>
              <Modal.Title>{isEdit ? "Edit Banner" : "Add Banner"}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
            <Form onSubmit={(e)=>{
              e.preventDefault()
                callAddEdit()
            }}>
      	
      <p className="label">Banner</p>
      <Form.Group className="form-group" controlId="formBasicEmail">
				<Form.Control type="file" placeholder="Banner"   onChange={(e)=>{
                    setBanner({
                        ...Banner,banner:e.target.files[0]
                    })
                }}/>
			</Form.Group>
            <p className="label">Icon</p>
      <Form.Group className="form-group" controlId="formBasicEmail">
				<Form.Control type="file" placeholder="Icon"   onChange={(e)=>{
                    setBanner({
                        ...Banner,icon:e.target.files[0]
                    })
                }}/>
			</Form.Group>
            <p className="label">Priority</p>
      <Form.Group className="form-group" controlId="formBasicEmail">
				<Form.Control type="number" placeholder="Enter Banner Priority"   onChange={(e)=>{
                    setBanner({
                        ...Banner,priority:e.target.value
                    })
                }}/>
			</Form.Group>
      <p className="label">Banner For</p>
      <Form.Group className="form-group" controlId="formBasicEmail">
      <Form.Select name="userType" onChange={(e)=>{
        setCustomer({
            ...Banner,bannerFor:e.target.value
        })
      }} required>
                  <option value="Top"> Top</option>
                  <option value="Below">Below</option>
                  </Form.Select>
			</Form.Group>
            <p className="label">Link</p>
      <Form.Group className="form-group" controlId="formBasicEmail">
				<Form.Control type="text" placeholder="Enter Link"   onChange={(e)=>{
                    setBanner({
                        ...Banner,link:e.target.value
                    })
                }}/>
			</Form.Group>
      <p className="label">Status</p>
            <Switch checked={Banner.status} onChange = {(e)=>{setBanner({
                        ...Banner,status:e
                    })}} disabled={false} height={30}
                              width={60}
                              id="normal-switch"
                            />
            <Form.Group className="form-group" controlId="form-submit">
			<Button variant="primary" type='submit' disabled={addLoading} className="fill-button" style={{width:"100%"}}>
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