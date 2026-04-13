import { useEffect, useState } from "react"

import Pagination from "react-js-pagination";
import axiosInstance from "@/axiosConfig";
import cookie from 'js-cookie';
import swal from "sweetalert";
import Loader from "@/components/loader";
import { useRouter } from "next/router";
import Switch from "react-switch";

 


export default function Drivers(props) {
  const[fullPageLoading, setFullPageLoading]=useState(false)
  const[activePage, setActivePage]=useState(1)
  const[totalItemsCount, setTotalItemsCount]=useState(0)
  const[Reviws, setReviws]=useState([])
  const[search, setSearch]=useState({
    product_id:"",
    verified:null,
  })
  const[ActiveProducts, setActiveProducts]= useState([]);

const router=useRouter();
const[permissions, setPermissions] = useState('')
useEffect(()=>{
  if(cookie.get('permissions') && cookie.get('adminToken')){

    let per=cookie.get('permissions');
    setPermissions(JSON.parse(per))
    
   
    if(!JSON.parse(per).includes('viewReviews')){
      // router.push('/404')
    }
    else{
      handlePageChange(1)
      getAllActiveProducts()
    }
  }else{
    router.push('/admin-login')
  }
},[])


 
  const handlePageChange = async (page)=>{
    setActivePage(page)
    setFullPageLoading(true)
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const Reviws = await axiosInstance.post('/ratingreviews/GetAll',{...search,limit:20,skip:(page -1)*20})
    try{

      setReviws(Reviws.data.data)
      setTotalItemsCount(Reviws.data.count)
      setFullPageLoading(false)
    }
    catch(err){
      setFullPageLoading(false)
      console.log("error in fetching data", err)
    }
  }
  const updateStatus = async (status, id)=>{
    setFullPageLoading(true)
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    await axiosInstance.post('/ratingreviews/update',{id:id,verified:status})
    handlePageChange(activePage)
  }
  const getAllActiveProducts= async () =>{
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const Products = await axiosInstance.post('/productfi/getAllActive');
    setActiveProducts(Products.data.data.map((cur)=>{
      return {
        value:cur?._id,
        label:cur?.product_name
      }
    }))
  }
  return (
    <>
        <div className="page-content">
        <div className="common-table-wrap">
          <div className="header-row flora-row-common">
            <div className="heading-left-content">
              <h1>Reviews List ({!fullPageLoading ? totalItemsCount : 'loading...'})</h1>
            </div>
          </div>
            <div className="table-filter">
              <form className="filter-data-box">
              <div className="form-group">
                <select onChange={(e)=>{
                  setSearch({
                    ...search, product_id : e.target.value ? e.target.value  : e.target.value == ''? false : null
                  })
                }}>
                  <option value={null}>Select Product</option>
                  {ActiveProducts.map((cur)=><option value={cur.value}>{cur.label}</option>)}
                </select>
              </div>
              <div className="form-group">
                <select onChange={(e)=>{
                  setSearch({
                    ...search,verified:e.target.value == "true" ? true  : e.target.value == "false" ? false : null
                  })
                }}>
                  <option value={null}>Status</option>
                  <option value="true">Active</option>
                  <option value="false">In-Active</option>
                </select>
              </div>
              
               
              <div className="form-group"><button type="button" onClick={()=>handlePageChange(1)}><i class="fa-solid fa-magnifying-glass"></i></button>
              <button type="button" onClick={()=>router.reload()}><i class="fa-solid fa-rotate-right"></i></button>
</div>
              </form>
            </div>
            <div className="table-data">
            {fullPageLoading ? 
            <Loader/> :
            <>
              <table className="common-table" cellPadding="0" cellSpacing="0" align="left" width="100%">
                <thead>
                  <tr>
                  <th scope="col">Added Date</th>
                  <th scope="col">Product Name</th>
                  <th scope="col">User Name</th>
                  <th scope="col">Rating</th>
                  <th scope="col">Review</th>
                  <th scope="col">Summary</th>
                  {
                    permissions.includes('verifyReviews') && 
                  <th scope="col">Status</th>
                  }
                  </tr>
                </thead>
                <tbody>
                  
                {Reviws?.length > 0 && Reviws.map((cur)=>{
                  console.log(cur)
                  return (
                <tr>
                  <td data-label="Added Date">{cur.created_at.slice(0,10)}</td>
                  <td data-label="Product Name">{cur.product_id?.product_name}</td>
                  <td  data-label="User Name">{cur.userName}  </td>
                  <td  data-label="Rating">{cur.rating}  </td>
                  <td  data-label="Review">{cur.review}  </td>
                  <td  data-label="Summary">{cur.summary}  </td>
                  {
                    permissions.includes('verifyReviews') &&
                  <td  data-label="Status"><Switch checked={cur.verified} onChange = {(e)=>{updateStatus(e, cur._id)}}
                              disabled={false}
                              height={20}
                              width={40}
                              id="normal-switch"
                            /> </td>
                  }
                </tr>
                  )
                })}
                
                </tbody>
              </table>
              {Reviws?.length == 0 && <h2 className="no-data-table">No Review found</h2>}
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
        
   </>
  )
} 