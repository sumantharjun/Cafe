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
import Head from "next/head";
import { CKEditor } from 'ckeditor4-react';


export const getServerSideProps=async(context)=>{
  try {
    const cookies = parse(context.req.headers.cookie || '');
    const Categories = await axiosInstance.get('/admin/product_category',{headers: { Authorization: `Bearer ${cookies.adminToken}`, },})
    return{  
             props:{Categories:Categories.data},
    }
  } catch (error) {
    return {
      redirect: {
        destination: '/admin-login', 
        permanent: false,
      },
    };
  }
 

}
function CategoryTree({ categories,Ids ,setIds,setShowadd,parentCat, setIsEdit, proCatClicked, Category, setCategory }) {
  return (
    <>
    <Head>
    <script src="https://cdn.ckeditor.com/4.17.1/standard/ckeditor.js"></script>
    <link rel="stylesheet" href="https://cdn.ckeditor.com/4.17.1/standard/ckeditor.css"/>
    </Head>
    <ul>
      {categories.map((category) => {
        let cat = category
        if(Object.keys(category).length == 1){
          cat = category[Object.keys(category)[0]]
        }
        return (
          <>
          
          <li key={cat._id}>
                <a onClick={(e)=>e.preventDefault()}>{cat.category_name}</a> 
                <button onClick={()=>{
                      setIsEdit(cat._id)
                      setCategory({...Category,...cat})
                      setShowadd(cat.parent ? cat.parent._id : "N/A")
                    }} className="text-underline">edit</button>
                    {/* <button onClick={()=>{
                      proCatClicked(cat._id, cat.category_name, "priority")
                    }} className="text-underline">Edit Indexes</button>
                    <button onClick={()=>{
                      proCatClicked(cat._id, cat.category_name, "products")
                    }} className="text-underline">Add/Edit Products</button> */}
                {cat.children &&
                <div className={Ids.includes(cat._id) ? 'showbottomlist' : ''}
                              onClick={() => {
                                if(Ids.includes(cat._id)){
                                  setIds(Ids.filter((cc)=>cc!=cat._id))
                                } else{
                                  setIds([...Ids,cat._id])
                                }
                              }}
                            >
                              {Ids.includes(cat._id) ? '-' : '+'}
                            </div> }
          {(cat.children && Ids.includes(cat._id)) && (
            <CategoryTree categories={Object.values(cat.children)} Ids={Ids} setIds={setIds} setShowadd={setShowadd} parentCat={cat._id} 
            setCategory ={setCategory} Category ={Category} setIsEdit ={setIsEdit} proCatClicked = {proCatClicked}
            />
          ) }
          <ul>
          <li className="category_addmore" onClick={()=>setShowadd(cat._id)}>add more</li>
          </ul>
         
        </li>
          </>
        )
        
          })}
          {/* <li className="category_addmore" onClick={()=>setShowadd(parentCat)}>add parent category</li> */}
    </ul>

    </>
  );
}
export default function Categories(props) {
  const [openCategories, setOpenCategories] = useState([]);
  const isCategoryOpen = (categoryId) => openCategories.includes(categoryId);
  const[showwadd, setShowadd]=useState(false)
  const[isEdit, setIsEdit]=useState(false)
  const[CatId, setCatId]=useState(false)
  const[CatId2, setCatId2]=useState(false)

  const[Products, setProducts]=useState([])
  const[CatProLoading, setCatProLoading]=useState(false)
  const[CatNAme, setCatNAme]=useState("")



  const[fullPageLoading, setFullPageLoading]=useState(false)
  const[activePage, setActivePage]=useState(1)
  const[totalItemsCount, setTotalItemsCount]=useState(0)
  const[Categories, setCategories]=useState(props.Categories.data[0])
  const[Ids, setIds]=useState([])
  const[AllProLoading, setAllProLoading]=useState(true);
  const[AllProducts, setAllProducts]=useState([]);
  // const [altTags, setaltTags] = useState("");
  // const [Titlee, setTitlee] = useState("");
  // const [iconAltTag, setIconAltTag] = useState("");
  // const [iconTitle, setIconTitle] = useState("");
  const[Category, setCategory]=useState({
    adminID:cookie.get("adminID"),
    category_name:"",
    slug:"",
    priority:"",
    heading:"",
    parent:"",
    banner:"",
    icon:"",
    meta_title:"",
    meta_keyword:"",
    meta_desc:"",
    status:false,
    ShowInHeader:false,
    ShowInCategoryPage:false,
    altTags:"",
    Titlee:"",
    iconTitle:"",
    iconAltTag:"",
    ogContent:""
  })
  const[addLoading, setAddLoading]=useState(false)
  const[search, setSearch]=useState({
    category_name:"",
    status:"",
  })
  useEffect(()=>{

    console.log("^^^^^^", props)
  },[])
  const handlePageChange = async (page)=>{
    setActivePage(page)
    setFullPageLoading(true)
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const Cat = await axiosInstance.get('/admin/product_category',{...search,limit:page,skip:(page -1)*20})
    setCategories(Cat.data.data[0])
    setTotalItemsCount(Cat.data.count)
    setFullPageLoading(false)
  }
  const deleteCat = async ()=>{
    try {
      setShowadd(false)
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const Cat = await axiosInstance.post('/admin/deleteAllCategory',{categoryId:isEdit})
    setIsEdit(false)
    setCategory({
      adminID:cookie.get("adminID"),
      category_name:"",
      slug:"",
      priority:"",
      heading:"",
      parent:"",
      banner:"",
      icon:"",
      meta_title:"",
      meta_keyword:"",
      meta_desc:"",
      status:false,
      ShowInHeader:false,
      ShowInCategoryPage:false,
      titles:"",
           altTags:"",
           iconAltTag:"",
           iconTitle:"",
           ogContent:""
    })
    handlePageChange(activePage)
    } catch (error) {
      setCategory({
        adminID:cookie.get("adminID"),
        category_name:"",
        slug:"",
        priority:"",
        heading:"",
        parent:"",
        banner:"",
        icon:"",
        meta_title:"",
        meta_keyword:"",
        meta_desc:"",
        status:"",
        ShowInHeader:"",
        ShowInCategoryPage:"",
        titles:"",
           altTags:"",
           iconAltTag:"",
           iconTitle:"",
           ogContent:""
      })
      swal(error.response.data.data)
      console.log(error)
    }
  }
  const proCatClicked = (id, name, type)=>{
    if(type == 'priority'){
      setCatId(id)
      setProducts([])
      setCatNAme(name)
      setCatProLoading(true)
      getProductsForPriorty(id)
    } else if(type == 'products'){
      setCatId2(id)
      // setProducts([])
      setCatNAme(name)
      // setCatProLoading(true)
      // getProductsForPriorty(id)
    }
    
  }
  const callAddEdit = async ()=>{
    try {
        setAddLoading(true)
        var requestData = new FormData();
        requestData.append("category_name", Category.category_name);
        requestData.append("slug", Category.slug);

        requestData.append("heading", Category?.heading);
        requestData.append("priority", Category.priority);
        requestData.append("parent", showwadd == "N/A" ? "" :showwadd);
        requestData.append("banner", Category.banner);
        requestData.append("icon", Category.icon);
        requestData.append("content", Category.content);
        requestData.append("meta_title", Category.meta_title);
        requestData.append("meta_keyword", Category.meta_keyword);
        requestData.append("meta_desc", Category.meta_desc);
        requestData.append("ShowInHeader", Category.ShowInHeader);
        requestData.append("ShowInCategoryPage", Category.ShowInCategoryPage? Category.ShowInCategoryPage:false);
        requestData.append("status", Category.status);
        requestData.append("titles",Category.titles );
        requestData.append("altTags",Category.altTags );
        requestData.append("iconTitle",Category.iconTitle );
        requestData.append("iconAltTag",Category.iconAltTag );
        requestData.append("ogContent",Category.ogContent );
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
            heading:"",
            parent:"",
            banner:"",
            icon:"",
            meta_title:"",
            meta_keyword:"",
             meta_desc:"",
            status:false,
           ShowInHeader:false,
           ShowInCategoryPage:false,
           titles:"",
           altTags:"",
           iconAltTag:"",
           iconTitle:"",
           ogContent:""
          })
          swal(`Category ${isEdit ? "Updated" : " Added"} Successfully`)
          setIsEdit(false)
          setAddLoading(false)
          handlePageChange(activePage)
        } else {
          setShowadd(false)
          setIsEdit(false)
          setCategory({
            adminID:cookie.get("adminID"),
            category_name:"",
            priority:"",
            heading:"",
            parent:"",
            banner:"",
            icon:"",
            meta_title:"",
            meta_keyword:"",
             meta_desc:"",
            status:false,
           ShowInHeader:false,
           ShowInCategoryPage:false,
           titles:"",
           altTags:"",
           iconAltTag:"",
           iconTitle:"",
           ogContent:""
          })
          swal("Something went Wrong, Please try again")
        }
      } catch (error) {
        setAddLoading(false)
        if(isEdit && Array.isArray(error.response.data.result)){
          swal(Object.values(error.response.data.result[0])[0])
          return
        } else if (Array.isArray(error.response.data.data)){
          swal(Object.values(error.response.data.data[0])[0])
        } else {
          swal("Name or Email alraedy Exits")
        }
        console.log(error)
      }
  }
  const getallproducts = async ()=>{
    setAllProLoading(true)
    setAllProducts([])
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const ProdutsResp = await axiosInstance.post('/admin/productfi/getVendorCategory',{field: 'product_categories'})
    console.log(ProdutsResp.data)
    setAllProducts(ProdutsResp.data.data)
    setAllProLoading(false)
  }
  useEffect(()=>{
    if(!cookie.get('adminToken')){
      router.push('/admin-login')
    }
    getallproducts()
    // handlePageChange(1)
   
  },[])
// console.log("777777777", props)
  const UpdateStatus = async (_id, status)=>{
    setFullPageLoading(true)
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    await axiosInstance.post('/admin/updateCategoryStatus',{_id,status})
    handlePageChange(activePage)
  }
  const  getProductsForPriorty = async(id)=>{
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    let proodd = await axiosInstance.post('admin/getAllForPriority',{product_categories:id, limit:1000})
    if(proodd.data.data.length == 0){
      swal("No products Fount for this Catagory")
    } else {
      setProducts(proodd.data.data)
      setCatProLoading(false)
    }
  }
  const  UpdatePriority = async()=>{
    let arr = []

    for(let i of Products){
      for (let p of i.priority_obj){
        if(p.category == CatId){
          arr.push({product_id:i._id, category:p.category, priority:p.priority})
        }
      }
    }
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    let proodd = await axiosInstance.post('/admin/updatePriority',{priorityobj:arr})
    if(proodd.status == 200){
      swal("Priority Updated")
      setProducts([])
      setCatId(false)
    }
  }
  const  UpdateAddRemove = async()=>{
    setAllProLoading(true)
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    let proodd = await axiosInstance.post('/admin/productfi/updateCategoriesInProducts',{
      category_id: CatId2,
      product_ids:AllProducts.filter((cc)=>cc.product_categories.includes(CatId2)).map((ccc)=>ccc._id)})
    if(proodd.status == 200){
      swal("Updated Successfully")
      setAllProLoading(false)
      setCatId2(false)
      getallproducts()
    }
  }


 
  return (
    <>
    {CatId ? <div className="page-content">
    <div className="common-table-wrap">
          <div className="header-row flora-row-common">
            <div className="heading-left-content">
              <h1>{CatNAme} Products : ({Products?.length})</h1>
            </div>
            <div className="heading-right-content">
            <button onClick={()=>{
                UpdatePriority()
              }
                } className="fill-button" style={{marginRight:"10px"}}>Update</button>
              <button onClick={()=>{
                setCatId(false)
                setCatProLoading(false)
                setCatNAme('')
                setProducts([])
              }
                } className="fill-button">Back</button>
            </div> 
          </div>
           
            <div className="table-data">
            {CatProLoading ? 
            <h1>Loading ...</h1> :
            <>
              <table className="common-table" cellPadding="0" cellSpacing="0" align="left" width="100%">
              <thead>
                <tr>
                <th scope="col">Product Name</th>
                <th scope="col">SKU</th>
                <th scope="col">Priority</th>
      
                </tr>
              </thead> 
              <tbody>
           
                
              {Products?.length > 0 && Products.map((cur)=>{
                return (
              <tr>
                <td data-label="Product Name">{cur.product_name}</td>
                <td data-label="SKU">{cur.SKUCode}</td>

                <td data-label="Priority"><input type="number" value={cur.priority_obj.filter((cc)=>cc.category == CatId).length > 0 ? cur.priority_obj.filter((cc)=>cc.category == CatId)[0].priority : ""} onChange={(e)=>{
                  let obj = Products.map((cc)=>{
                    if(cc._id == cur._id){
                       return {
                        ...cc, priority_obj:[...cc.priority_obj.filter((ccc)=>ccc.category != CatId),{category:CatId, priority:e.target.value}]
                       }
                    }else{
                      return cc
                    }
                  })
                  setProducts(obj)
                  // setProducts([...Products.filter((cc)=> cc._id != cur._id), {
                  //   ...cur,
                  //   priority_obj:[...cur.priority_obj.filter((ccc)=>ccc.category != CatId), {category:e.target.value}]
                  // }])
                }}></input></td>                
             </tr>
                )
              })}
              
              </tbody>
            </table>
              </>
              }
              </div>
            </div>
          </div> : CatId2 ?  <div className="page-content">
    <div className="common-table-wrap">
          <div className="header-row flora-row-common">
            <div className="heading-left-content">
              <h1>Add/Remove Products of {CatNAme}</h1>
              <h5 className="bottom-gap bold-text-color">Product in {CatNAme} : {AllProducts.filter((cc)=>cc.product_categories.includes(CatId2)).length}</h5>

            </div>
            <div className="heading-right-content">
            <button onClick={()=>{
                UpdateAddRemove()
              }
                } className="fill-button" style={{marginRight:"10px"}}>Update</button>
              <button onClick={()=>{
                setCatId2(false)
                // setCatProLoading(false)
                // setCatNAme('')
                // setProducts([])
                getallproducts()
              }
                } className="fill-button">Back</button>
            </div> 
          </div>
           
            <div className="table-data">
            {AllProLoading ? 
            <h1>Loading ...</h1> :
            <>
              <table className="common-table" cellPadding="0" cellSpacing="0" align="left" width="100%">
              <thead>
                <tr>
                <th scope="col"><input type='checkbox' checked = {AllProducts.filter((cc)=>cc.product_categories.includes(CatId2)).length == AllProducts.length} onChange={(e)=>{
                      setAllProducts(AllProducts.map((cur)=>{
                        return {
                          ...cur,product_categories: e.target.checked ? !cur.product_categories.includes(CatId2) ? [...cur.product_categories, CatId2] : cur.product_categories : cur.product_categories.filter((cc)=>cc!=CatId2) 
                        }
                      }))
                   }}/></th>

                <th scope="col">SKU</th>
                <th scope="col">Product Name</th>
                </tr>
              </thead> 
              <tbody>
           
                
              {AllProducts?.length > 0 && AllProducts.map((prod, index)=>{
                return (
              <tr>
                <td data-label="Check"> <input type='checkbox' checked = {prod.product_categories.includes(CatId2)} onChange={(e)=>{
                            let arr = AllProducts
                            let obj = {...prod}
                            let vendors = e.target.checked ? !obj.product_categories.includes(CatId2) ? [...obj.product_categories, CatId2] : obj.product_categories : obj.product_categories.filter((cc)=>cc!=CatId2)
                            obj['product_categories'] = [...vendors]
                            arr[index] = obj
                      setAllProducts([...arr])
                   }}/></td>
                <td data-label="SKU">{prod.SKUCode}</td>
                <td data-label="Product Name">{prod.product_name}</td>
             </tr>
                )
              })}
              
              </tbody>
            </table>
              </>
              }
              </div>
            </div>
          </div>:  showwadd ? 
     <div show={showwadd} className="page-content">
        <div className="header-row flora-row-common">
            <div className="heading-left-content">
              <h1>{isEdit ? "Edit Category" : "Add Category"}</h1>
            </div>
            <div className="heading-right-content">
            <button onClick={()=>{
                setShowadd(false)
                setIsEdit(false)
                setCategory({
                   adminID:cookie.get("adminID"),
                   category_name:"",
                   priority:"",
                   heading:"",
                   parent:"",
                   banner:"",
                   icon:"",
                   meta_title:"",
                   meta_keyword:"",
                   meta_desc:"",
                   status:"",
                   ShowInHeader:"",
                   ShowInCategoryPage:"",
                   content:"",
                   titles:"",
           altTags:"",
           iconAltTag:"",
           iconTitle:"",
           ogContent:""
                  })
                }} className="fill-button btn btn-primary">Back</button>
            </div> 
          </div>
          <div className="modal-content modal-dialog.coupon_popup">
          
            <div>
              <div  className="popup-scroll-bar">

            <Form onSubmit={(e)=>{
              e.preventDefault()
                callAddEdit()
            }}>
                <Form.Group className="form-group " controlId="formBasicEmail">
				<Form.Control type="text" placeholder="Name*" value={Category.category_name} required onChange={(e)=>{
                    setCategory({
                        ...Category,category_name:e.target.value
                    })
                }}/>
			</Form.Group>
      <Form.Group className="form-group" controlId="formBasicEmail">
				<Form.Control type="text" placeholder="slug* ex- chicken/bone-less" value={Category.slug} required onChange={(e)=>{
                    setCategory({
                        ...Category,slug:e.target.value
                    })
                }}/>
			</Form.Group>
      {/* <Form.Group className="form-group" controlId="formBasicPassword">
      <Form.Select name="userType" value={Category.parent} onChange={(e)=>{
        setCategory({
            ...Category,parent:e.target.value
        })
      }} >
                  <option value=""> Parent Category</option>
                 {Categories.map((cat)=><option value={cat._id}> {cat.category_name}</option>)}
                  </Form.Select>	
          </Form.Group> */}
            <Form.Group className="form-group" controlId="formBasicEmail">
				<Form.Control type="number" placeholder="Priority" value={Category.priority}  onChange={(e)=>{
                    setCategory({
                        ...Category,priority:e.target.value
                    })
                }}/>
			</Form.Group>
      <p className="label">Heading</p>
      <Form.Group className="form-group" controlId="formBasicEmail">
				<Form.Control type="text" placeholder="Heading" value={Category?.heading}  onChange={(e)=>{
                    setCategory({
                        ...Category,heading:e.target.value
                    })
                }}/>
			</Form.Group>
      <p className="label">Icon (600px X 600px)</p>
      {(Category.icon && typeof Category.icon == 'string') &&<>
      <div class="header-toggle"><i class="fa-solid fa-xmark" onClick={()=>{
        setCategory({
          ...Category,icon:''
      })
      }}></i></div>
       <img src={`${url}/upload/${Category.icon}`} height={'100px'}/> </>}
     
      <Form.Group className="form-group" controlId="formBasicEmail">
				<Form.Control type="file" placeholder="Icon*"   onChange={(e)=>{
                    setCategory({
                        ...Category,icon:e.target.files[0]
                    })
                }}/>
			</Form.Group>
      <p>ALT Tag</p>
            <input type='text' value={Category.iconAltTag} onChange={(e)=>{
              // let arr = [...altTags]
              setCategory({
                ...Category,
                iconAltTag:e.target.value})
              // setaltTags([...arr])
            }}/>
            <p>Title</p>
            <input type='text' value={Category.iconTitle} onChange={(e)=>{
              // let arr = [...Titlee]
              setCategory({
                ...Category,
                iconTitle:e.target.value})
              // setTitlee([...arr])
            }}/>
      <p className="label">Banner  (2024px X 400px)</p>
      {(Category.banner && typeof Category.banner == 'string') && <><div class="header-toggle"><i class="fa-solid fa-xmark" onClick={()=>{
        setCategory({
          ...Category,banner:''
      })
      }}></i></div>
      <img src={`${url}/upload/${Category.banner}`} height={'100px'}/></>}
     
      <Form.Group className="form-group" controlId="formBasicEmail">
				<Form.Control type="file" placeholder="Banner*"   onChange={(e)=>{
                    setCategory({
                        ...Category,banner:e.target.files[0]
                    })
                }}/>
			</Form.Group>
      <p>ALT Tag</p>
            <input type='text' value={Category.altTags} onChange={(e)=>{
              // let arr = [...altTags]
              setCategory({
                ...Category,
                altTags:e.target.value})
              // setaltTags([...arr])
            }}/>
            <p>Title</p>
            <input type='text' value={Category.titles} onChange={(e)=>{
              // let arr = [...Titlee]
              setCategory({
                ...Category,
                titles:e.target.value})
              // setTitlee([...arr])
            }}/>
      <p className="label">Meta Title</p>
      <Form.Group className="form-group" controlId="formBasicEmail">
				<Form.Control type="text" placeholder="Meta Title*" value={Category.meta_title} required onChange={(e)=>{
                    setCategory({
                        ...Category,meta_title:e.target.value
                    })
                }}/>
			</Form.Group>
      <p className="label">Meta Keyword</p>
      <Form.Group className="form-group" controlId="formBasicEmail">
				<Form.Control type="text" placeholder="Meta Keywords*" value={Category.meta_keyword} required onChange={(e)=>{
                    setCategory({
                        ...Category,meta_keyword:e.target.value
                    })
                }}/>
			</Form.Group>
      <p className="label">Meta Description</p>
      <Form.Group className="form-group" controlId="formBasicEmail">
				<Form.Control type="text" placeholder="Meta Description*" value={Category.meta_desc} required onChange={(e)=>{
                    setCategory({
                        ...Category,meta_desc:e.target.value
                    })
                }}/>
			</Form.Group>
      <p className="label">Social Media Tags</p>
      <Form.Group className="form-group" controlId="formBasicEmail">
    <Form.Control 
        as="textarea" 
        placeholder="OG Content" 
        value={Category.ogContent} 
        onChange={(e) => {
            setCategory({
                ...Category,
                ogContent: e.target.value
            });
        }}
    />
</Form.Group>

      <Form.Group className="form-group" controlId="formBasicEmail">
        <p>Content</p>
        <CKEditor 
          config={{
            allowedContent: true,
          }}
          initData={Category.content}
          data={Category.content}
          onChange={(e) => {
            setCategory(prev => ({
              ...prev,
              content: e.editor.getData()
            }));
          }}
        />
			</Form.Group>
      <Form.Group className="form-group">
      <p className="label none-gap">Show in Header</p>
            <Switch checked={Category.ShowInHeader} onChange = {(e)=>{setCategory({
                        ...Category,ShowInHeader:e
                    })}} disabled={false} height={30}
                              width={60}
                              id="normal-switch"
                            />
                            </Form.Group>
                            <Form.Group className="form-group">
      <p className="label none-gap">Show on Category Page</p>
            <Switch checked={Category.ShowInCategoryPage} onChange = {(e)=>{setCategory({
                        ...Category,ShowInCategoryPage:e
                    })}} disabled={false} height={30}
                              width={60}
                              id="normal-switch"
                            />
                            </Form.Group>
                            <Form.Group className="form-group">
      <p className="label none-gap">Status</p>
            <Switch checked={Category.status} onChange = {(e)=>{setCategory({
                        ...Category,status:e
                    })}} disabled={false} height={30}
                              width={60}
                              id="normal-switch"
                            />
                            </Form.Group>
                            <div className="flora-row-common">
            <Form.Group className="form-group flora-half-col" controlId="form-submit">
			<Button variant="primary" type='submit' disabled={addLoading} className="fill-button" style={{width:"100%"}}>
        {addLoading ? "Submitting" : "Submit"}
			</Button>
     
            </Form.Group>
            <Form.Group className="form-group flora-half-col" controlId="form-submit">
            {isEdit && <Button variant="primary" type='button' className="text-underline blank-button" style={{width:"100%"}} onClick={()=>{
        deleteCat()
      }}>
       Delete 
			</Button>}
            </Form.Group>
            </div>
			</Form>
              </div>
            </div>
          </div>
        </div> : 
        <div className="page-content">
        <div className="common-table-wrap">
          <div className="header-row flora-row-common">
            <div className="heading-left-content">
              <h1>Categories</h1>
            </div>
            <div className="heading-right-content">
              <button onClick={()=>{
                setCategory({
                  adminID:cookie.get("adminID"),
                  category_name:"",
                  priority:"",
                  heading:"",
                  parent:"",
                  banner:"",
                  icon:"",
                  meta_title:"",
                  meta_keyword:"",
                  meta_desc:"",
                  status:false,
                 ShowInHeader:false,
                 ShowInCategoryPage:false,
                 titles:"",
           altTags:"",
           iconAltTag:"",
           iconTitle:""
                })
                setShowadd("N/A")
              }
                
                } className="fill-button">Add Parent Category</button>
            </div> 
          </div>
            {/* <div className="table-filter">
              <form className="filter-data-box">
              <div className="form-group"><input type="text" placeholder="Name" onChange={(e)=>{
                setSearch({...search,category_name:e.target.value})
              }}/></div>
              <div className="form-group">
                <select onChange={(e)=>{
                  setSearch({
                    ...search,status:e.target.value ? e.target.value : null
                  })
                }}>
                 <option value=""> Status</option>
                  <option value={true}> Active</option>
                  <option value={false}>In-Active</option>
                </select>
              </div>
              <div className="form-group"><button type="button" onClick={()=>handlePageChange(1)}><i class="fa-solid fa-magnifying-glass"></i></button></div>
              </form>
            </div> */}
            <div className="table-data">
            {fullPageLoading ? 
            <Loader/> :
            <>
              <div className="flora-category-main-wrp flora-row-common">
                <div className="flora-category-left category-page-menuItem">
                  <CategoryTree categories={Categories.map((cuuu)=>{
                    if(!Object.values(cuuu)[0].parent){
                      return Object.values(cuuu)[0]
                    }
                  }).filter((cur)=>cur)} Ids={Ids} setIds={setIds} setShowadd={setShowadd} parentCat= {"N/A"} 
                  setCategory ={setCategory} Category ={Category} setIsEdit ={setIsEdit} proCatClicked = {proCatClicked}/>
                </div>
                <div className="flora-category-right">

                </div>
              </div>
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
          </div>}

         
         
          <footer></footer>
   </>
  )
} 