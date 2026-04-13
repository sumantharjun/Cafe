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
import Moment from 'react-moment';
import url from "@/config";
import TableActionsMenu from "@/components/ui/table-actions-menu";


// export const getServerSideProps=async(context)=>{
//   try {
//     const cookies = parse(context.req.headers.cookie || '');
//     const Categories = await axiosInstance.post('/admin/AdminUsersGetAll',{limit:20,skip:0,headers: { Authorization: `Bearer ${cookies.adminToken}`, },})
//     return{  
//              props:{Categories:Categories.data},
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
export default function Categories(props) {
  const[showwadd, setShowadd]=useState(false)
  const[isEdit, setIsEdit]=useState(false)
  const[fullPageLoading, setFullPageLoading]=useState(false)
  const[activePage, setActivePage]=useState(1)
  const[totalItemsCount, setTotalItemsCount]=useState(0)
  const[Categories, setCategories]=useState([])
  const[Category, setCategory]=useState({
    adminID:cookie.get("adminID"),
    category_name:"",
    priority:"",
    parent:"",
    banner:"",
    icon:"",
    meta_title:"",
    meta_keyword:"",
    meta_desc:"",
    status:false,
    ShowInHeader:false
  })
  const[addLoading, setAddLoading]=useState(false)
  const[search, setSearch]=useState({
    category_name:"",
    status:"",
  })
  const router= useRouter()
  const handlePageChange = async (page)=>{
    setActivePage(page)
    setFullPageLoading(true)
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const Cat = await axiosInstance.post('/admin/product_category/GetAll',{...search,limit:page,skip:(page -1)*20})
    setCategories(Cat.data.data[0])
    setTotalItemsCount(Cat.data.count)
    setFullPageLoading(false)
  }
  const callAddEdit = async ()=>{
    try {
        setAddLoading(true)
        var requestData = new FormData();
        requestData.append("category_name", Category.category_name);
        requestData.append("priority", Category.priority);
        requestData.append("parent", Category.parent);
        requestData.append("banner", Category.banner);
        requestData.append("icon", Category.icon);
        requestData.append("meta_title", Category.meta_title);
        requestData.append("meta_keyword", Category.meta_keyword);
        requestData.append("meta_desc", Category.meta_desc);
        requestData.append("ShowInHeader", Category.ShowInHeader);
        requestData.append("status", Category.status);
        if(isEdit){
           requestData.append("id", isEdit);
         }

        axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
        let str = '/admin/product_category'
        if(isEdit){
            str = "/admin/product_category/update"
        }
        const callAdd = await axiosInstance.post(str,requestData)
        if(callAdd.status == 200 || callAdd.status == 201){
          setShowadd(false)
          setCategory({
            adminID:cookie.get("adminID"),
            category_name:"",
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
          swal(`Record ${isEdit ? "Updated" : " Added"} Successfully`)
          setAddLoading(false)
          handlePageChange(activePage)
        } else {
          setShowadd(false)
          swal("Something went Wrong, Please try again")
        }
      } catch (error) {
        swal("something went Wrong, Please try again")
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
              <h1>Categories</h1>
            </div>
            <div className="heading-right-content">
              <button onClick={()=>setShowadd(true)} className="fill-button">Add Category</button>
            </div> 
          </div>
            <div className="table-data filter-top-first-row scroll-x-common-desktop-view">
            {fullPageLoading ? 
            <Loader/> :
            <>
              <table className="common-table" cellPadding="0" cellSpacing="0" align="left" width="100%">
                <thead>
                  <tr>
                  <th scope="col">Icon</th>
                  <th scope="col">Catagory Name</th>
                  <th scope="col">Parent Catagory Name</th>
                  <th scope="col">Products</th>
                  <th scope="col">Priority</th>
                  <th scope="col">Status</th>
                  <th scope="col">Show in Header</th>
                  <th scope="col">Action</th>
                  </tr>
                </thead>
                <tbody>
                <tr>
                <td><div className="form-group"><input type="text" placeholder="Name" onChange={(e)=>{
                  setSearch({...search,category_name:e.target.value})
                }}/></div></td>
                <td></td>
                <td></td>
                <td></td>
                <td></td>
                <td><div className="form-group">
                <select onChange={(e)=>{
                  setSearch({
                    ...search,status:e.target.value ? e.target.value : null
                  })
                }}>
                 <option value=""> Status</option>
                  <option value={true}> Active</option>
                  <option value={false}>In-Active</option>
                </select>
              </div></td>
                <td></td>
                <td>
                <div className="form-group">
                  <button type="button" className="flora-search-btn" onClick={()=>handlePageChange(1)}><i className="fa-solid fa-magnifying-glass"></i></button>
                  <button type="button" className="flora-reload-btn" onClick={()=>router.reload()}><i className="fa-solid fa-rotate-right"></i></button>
                </div>
                </td>
                </tr>
                  
                {Categories?.length > 0 && Categories.map((cur)=>{
                    console.log(cur)
                  return (
                <tr key={cur._id}>
                  <td  data-label="Icon">{cur.icon ? <img src={`${url}/upload/${cur.icon}`} style={{maxWidth: "100px", height: "auto", objectFit: "contain"}}></img> : "N/A"}  </td>
                  <td  data-label="Catagory Name">{cur.category_name}  </td>
                  <td  data-label="Parent Catagory Name">{cur.parent ? cur.parent?.category_name : "N/A"}  </td>
                  <td  data-label="Products">{cur.prodCount}  </td>
                  <td  data-label="Priority">{cur.priority}  </td>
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
                    <TableActionsMenu
                      actions={[
                        {
                          label: 'Edit',
                          icon: 'fas fa-edit',
                          onClick: () => {
                            setIsEdit(cur._id)
                            setCategory({...Category,...cur,parent:cur?.parent?._id || null})
                            setShowadd(true)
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
             category_name:"",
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
              <Modal.Title>{isEdit ? "Edit Category" : "Add Category"}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
            <Form onSubmit={(e)=>{
              e.preventDefault()
                callAddEdit()
            }}>
                <Form.Group className="form-group" controlId="formBasicEmail">
				<Form.Control type="text" placeholder="Name*" value={Category.category_name} required onChange={(e)=>{
                    setCategory({
                        ...Category,category_name:e.target.value
                    })
                }}/>
			</Form.Group>
      <Form.Group className="form-group" controlId="formBasicPassword">
      <Form.Select name="userType" value={Category.parent} onChange={(e)=>{
        setCategory({
            ...Category,parent:e.target.value
        })
      }} >
                  <option value=""> Parent Category</option>
                 {Categories.map((cat)=><option value={cat._id}> {cat.category_name}</option>)}
                  </Form.Select>	
          </Form.Group>
            <Form.Group className="form-group" controlId="formBasicEmail">
				<Form.Control type="number" placeholder="Priority*" value={Category.priority} required onChange={(e)=>{
                    setCategory({
                        ...Category,priority:e.target.value
                    })
                }}/>
			</Form.Group>
      <p className="label">Icon</p>
      <Form.Group className="form-group" controlId="formBasicEmail">
				<Form.Control type="file" placeholder="Icon*"   onChange={(e)=>{
                    setCategory({
                        ...Category,icon:e.target.files[0]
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
      <Form.Group className="form-group" controlId="formBasicEmail">
				<Form.Control type="text" placeholder="Meta Title*" value={Category.meta_title} required onChange={(e)=>{
                    setCategory({
                        ...Category,meta_title:e.target.value
                    })
                }}/>
			</Form.Group>
      <Form.Group className="form-group" controlId="formBasicEmail">
				<Form.Control type="text" placeholder="Meta Keywords*" value={Category.meta_keyword} required onChange={(e)=>{
                    setCategory({
                        ...Category,meta_keyword:e.target.value
                    })
                }}/>
			</Form.Group>
      <Form.Group className="form-group" controlId="formBasicEmail">
				<Form.Control type="text" placeholder="Meta Description*" value={Category.meta_desc} required onChange={(e)=>{
                    setCategory({
                        ...Category,meta_desc:e.target.value
                    })
                }}/>
			</Form.Group>
      <p className="label">Show in Header</p>
            <Switch checked={Category.ShowInHeader} onChange = {(e)=>{setCategory({
                        ...Category,ShowInHeader:e
                    })}} disabled={false} height={30}
                              width={60}
                              id="normal-switch"
                            />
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