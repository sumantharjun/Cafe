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
  const[totalItemsCount, setTotalItemsCount]=useState(0)
  const[Queries, setQueries]=useState([])
  const[search, setSearch]=useState({
    business_name:"",
    phone:"",
    email:"",
    city:"",
   
  })

const router=useRouter();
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
    const Queries = await axiosInstance.post('/admin/getAllBlog',{...search,limit:40,skip:(page -1)*40})
    setQueries(Queries.data.data)
    setTotalItemsCount(Queries.data.count)
    setFullPageLoading(false)
  }
  const deletePage = async (id)=>{
    // setActivePage(page)
    setFullPageLoading(true)
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    await axiosInstance.post('/admin/page/DeleteOne',{_id:id})
    handlePageChange(activePage)
  }
  const deleteBlog = async (_id)=>{
    try{
      swal({
        title: "Delete Blog",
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
          await axiosInstance.post('/admin/deleteBlog',{_id:_id})
          swal({
            title:'Success',
            text:`Blog has been deleted`,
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
  return (
    <>
        <div className="page-content">
        <div className="common-table-wrap">
          <div className="header-row flora-row-common">
            <div className="heading-left-content">
              <h1>Blogs ({!fullPageLoading ? totalItemsCount : 'loading...'})</h1>
            </div>
            <div className="heading-right-content">
              <button onClick={()=>router.push('/blogs/add')} className="fill-button">Add Blog</button>
            </div> 
          </div>
            <div className="table-data">
            {fullPageLoading ? 
            <Loader/> :
            <>
              <table className="common-table blogs-data" cellPadding="0" cellSpacing="0" align="left" width="100%">
                <thead>
                  <tr>
                  <th scope="col">Title</th>
                  <th scope="col">Status</th>
                  <th scope="col">Action</th>

                  </tr>
                </thead>
                <tbody>
                  
                {Queries?.length > 0 && Queries.map((cur)=>{
                  return (
                <tr>
                  <td data-label="Title">{cur.title}</td>
                  {/* <td  data-label="Title">{cur.title}  </td> */}
                  <td  data-label="Status">{cur.status ? "Active" : "In-Active"}  </td>
                  <td  data-label="Action">
                    <a className="text-underline" href={`/blogs/${cur.slug}?edit1=${cur._id}`}>Edit</a>
                    <a className="text-underline" onClick={(e)=>{
                      e.preventDefault()
                      deleteBlog(cur._id)
                    }} href=''
                    style={{marginLeft:'10px'}}
                    >Delete</a>

                  {/* <button onClick={()=>deletePage(cur._id)}>Delete</button> */}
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
                    itemsCountPerPage={40}
                    totalItemsCount={totalItemsCount}
                    onChange={handlePageChange}
                  />}
          </div>
        
   </>
  )
} 