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


export default function Categories(props) {
  const[showwadd, setShowadd]=useState(false)
  const[isEdit, setIsEdit]=useState(false)
  const[fullPageLoading, setFullPageLoading]=useState(false)
  const[activePage, setActivePage]=useState(1)
  const[totalItemsCount, setTotalItemsCount]=useState(0)
  const[Categories, setCategories]=useState([])
  const[Category, setCategory]=useState({
    adminID:cookie.get("adminID"),
    banner:"",
    name:"",
    status:"",
  })
  const[addLoading, setAddLoading]=useState(false)
 
  const handlePageChange = async (page)=>{
    setActivePage(page)
    setFullPageLoading(true)
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const Cat = await axiosInstance.post('/admin/getBlogCat',{limit:20,skip:(page -1)*20})
    setCategories(Cat.data.data)
    setTotalItemsCount(Cat.data.count)
    setFullPageLoading(false)
  }
  const callAddEdit = async ()=>{
    try {
        setAddLoading(true)
        var requestData = new FormData();
        requestData.append("name", Category.name);
        requestData.append("status", Category.status);
        requestData.append("banner", Category.banner);

        if(isEdit){
           requestData.append("_id", isEdit);
         }

        axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
        let str = '/admin/addBlogCat'
        if(isEdit){
            str = "/admin/updateBlogCat"
        }
        const callAdd = await axiosInstance.post(str,requestData)
        if(callAdd.status == 200 || callAdd.status == 201){
          setShowadd(false)
          setCategory({
            adminID:cookie.get("adminID"),
            banner:"",
    name:"",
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
    await axiosInstance.post('/admin/updateCategoryStatus',{_id,status})
    handlePageChange(activePage)
  }

  return (
    <>
        <div className="page-content">
        <div className="common-table-wrap">
          <div className="header-row flora-row-common">
            <div className="heading-left-content">
              <h1>Blog Categories</h1>
            </div>
            <div className="heading-right-content">
              <button onClick={()=>setShowadd(true)} className="fill-button">Add Category</button>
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
                  <th scope="col">Name</th>
                  <th scope="col">Status</th>
                  <th scope="col">Show in Header</th>
                  <th scope="col">Action</th>
                  </tr>
                </thead>
                <tbody>
                  
                {Categories?.length > 0 && Categories.map((cur)=>{
                    console.log(cur)
                  return (
                <tr>
                  <td  data-label="Banner">{cur.banner ? <img style={{maxWidth:'200px'}} src={`${url}/upload/${cur.banner}`}></img> : "N/A"}  </td>
                  <td  data-label="Name">{cur.name}  </td>
                  <td  data-label="Status">
                  <Switch checked={cur.status}  onChange = {(e)=>{UpdateStatus(cur._id, e)}}
                             disabled={false}
                              height={30}
                              width={60}
                              id="normal-switch"
                            />
                      </td>
                  <td  data-label="Show in Header"> {cur.ShowInHeader ? "Yes" : "No"}</td>
                  <td data-label="Action">
                    <button onClick={()=>{
                      setIsEdit(cur._id)
                      setCategory({...Category,...cur})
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
           setCategory({
            adminID:cookie.get("adminID"),
            banner:"",
            name:"",
            status:"",
           })
          }}>
          <Modal.Dialog>
            <Modal.Header closeButton>
              <Modal.Title>{isEdit ? "Edit Category" : "Add Category"}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
            <Form onSubmit={(e)=>{
              e.preventDefault()
                callAddEdit()
            }}>
                <Form.Group className="form-group" controlId="formBasicEmail">
				<Form.Control type="text" placeholder="Name*" value={Category.name} required onChange={(e)=>{
                    setCategory({
                        ...Category,name:e.target.value
                    })
                }}/>
			</Form.Group>
      
      <p className="label">Banner</p>
      <Form.Group className="form-group" controlId="formBasicEmail">
				<Form.Control type="file" placeholder="Banner*"   onChange={(e)=>{
                    setCategory({
                        ...Category,banner:e.target.files[0]
                    })
                }}/>
			</Form.Group>
      <p className="label">Status</p>
            <Switch checked={Category.status} onChange = {(e)=>{setCategory({
                        ...Category,status:e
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