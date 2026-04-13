import { useEffect, useState } from "react"

import Pagination from "react-js-pagination";
import axiosInstance from "@/axiosConfig";
import cookie from 'js-cookie';
import swal from "sweetalert";
import Loader from "@/components/loader";
import { useRouter } from "next/router";

 


export default function Drivers(props) {
  const[fullPageLoading, setFullPageLoading]=useState(false)
  const[activePage, setActivePage]=useState(1)
  const[total,setTotal]=useState('')
  const[totalItemsCount, setTotalItemsCount]=useState(0)
  const[Queries, setQueries]=useState([])
  const[search, setSearch]=useState({
    business_name:"",
    phone:"",
    email:"",
    city:"",
   
  })

const router=useRouter();
const[permissions, setPermissions] = useState('')
useEffect(()=>{
 let per=cookie.get('permissions');
 setPermissions(JSON.parse(per))
 

 if(!JSON.parse(per).includes('viewFooterPageList')){
   // router.push('/404')
 }
},[])
useEffect(()=>{
  if(!cookie.get('adminToken')){
    router.push('/admin-login')
  }
  handlePageChange(1)
  
},[])

 
  const handlePageChange = async (page)=>{
    setActivePage(page)
    setFullPageLoading(true)
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const Queries = await axiosInstance.post('/admin/page/GetAll',{...search,limit:page,skip:(page -1)*20})
    setQueries(Queries.data.data)
    setTotalItemsCount(Queries.data.count)
    setFullPageLoading(false)
    setTotal(Queries.data.data.length)
  }
  const deletePage = async (id)=>{
    // setActivePage(page)
    setFullPageLoading(true)
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    await axiosInstance.post('/admin/page/DeleteOne',{_id:id})
    handlePageChange(activePage)
  }
  return (
    <>
        <div className="page-content">
        <div className="common-table-wrap">
          <div className="header-row flora-row-common">
            <div className="heading-left-content">
              <h1>Pages({total ? total : 'loading...'})</h1>
            </div>
            {
              permissions.includes('addPage') &&
            <div className="heading-right-content">
              <button onClick={()=>router.push('/pages/add')} className="fill-button">Add Page</button>
            </div> 
            }
          </div>
            <div className="table-data">
            {fullPageLoading ? 
            <Loader/> :
            <>
              <table className="common-table " cellPadding="0" cellSpacing="0" align="left" width="100%">
                <thead>
                  <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Slug</th>
                  {/* <th scope="col">Title</th> */}
                  <th scope="col">Status</th>
                  {
                    (permissions.includes('editPage')|| permissions.includes('deletePage'))&&
                  <th scope="col">Action</th>
                  }

                  </tr>
                </thead>
                <tbody>
                  
                {Queries?.length > 0 && Queries.map((cur)=>{
                  console.log(cur)
                  return (
                <tr>
                  <td data-label="Name">{cur.name}</td>
                  <td  data-label="Slug">{cur.slug}  </td>
                  {/* <td  data-label="Title">{cur.title}  </td> */}
                  <td  data-label="Status">{cur.status ? "Active" : "In-Active"}  </td>
                  <td  data-label="Action">
                    {
                      permissions.includes('editPage') &&
                    <a className="text-underline" href={`/pages/${cur._id}`}>edit</a>
                    }
                    <br/>
                    {
                      permissions.includes('deletePage') &&
                    <button className="text-underline" onClick={()=>deletePage(cur._id)}>Delete</button>
                    }
                    </td>
                </tr>
                  )
                })}
                
                </tbody>
              </table>
              {Queries?.length == 0 && <h2 className="no-data-table">No record found</h2>}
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