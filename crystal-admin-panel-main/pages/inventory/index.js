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
  const[fullPageLoading, setFullPageLoading]=useState(false)
  const[activePage, setActivePage]=useState(1)
  const[totalItemsCount, setTotalItemsCount]=useState(0)
  const[Categories, setCategories]=useState([])
  const[ActiveProducts, setActiveProducts]= useState([]);
  const[PerPage,setPerPage] = useState(20)
  const[permissions, setPermissions] = useState('');
  const[search, setSearch]=useState({
    category_name:"",
    status:"",
  })
  const handlePageChange = async (page,count)=>{
    let perrpage = count ? count : PerPage
    setActivePage(page)
    setFullPageLoading(true)
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const Cat = await axiosInstance.post('/inventoryfi/GetAll',{...search,limit:perrpage,skip:(page -1)*perrpage})
    setCategories(Cat.data.data)
    setTotalItemsCount(Cat.data.count)
    setFullPageLoading(false)
  }
  useEffect(()=>{
    let per=cookie.get('permissions');
    setPermissions(JSON.parse(per))

  },[])
  const getAllActiveProducts= async () =>{
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const Products = await axiosInstance.post('/productfi/getAllActive');
    setActiveProducts(Products.data.data.map((cur)=>{
      return {
        ...cur,
        value:cur?._id,
        label:cur?.product_name
      }
    }))
  }
  
  useEffect(()=>{
    if(!cookie.get('adminToken')){
      router.push('/admin-login')
    }
    handlePageChange(1)
    getAllActiveProducts()
  },[])

  const downloadApi= async ()=>{
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
  try{
  const response = await axiosInstance.post(`/inventoryfi/DownloadInventory`,{...search});
  // console.log("88888", response.data)
  if (response && response.data) {
    const blob = new Blob([response.data], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = "Inventory.csv";
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    swal({
      title: "Inventory downloaded, successfully",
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
    {
      permissions.includes('viewInventory') &&
        <div className="page-content">
        <div className="common-table-wrap">
          <div className="header-row flora-row-common">
            <div className="heading-left-content">
              <h1>Added Inventories list : ({!fullPageLoading ? totalItemsCount : 'loading...'})</h1>
            </div>
            {
              permissions.includes('addInventory') &&
            <div className="heading-right-content">
              <button onClick={()=>router.push("/inventory/add-inventory")} className="fill-button">Add Inventory</button>
            </div> 
            }
          </div>
           
            <div className="table-data">
            {fullPageLoading ? 
            <Loader/> :
            <>
              <table className="common-table filter-top-first-row" cellPadding="0" cellSpacing="0" align="left" width="100%">
                <thead>
                  <tr>
                  <th scope="col">Product</th>
                  <th scope="col">SKU</th>
                  <th scope="col">Added Quantity</th>
                  <th scope="col">Sold Quantity</th>
                  <th scope="col">Added Date</th>
                  {/* <th scope="col">&nbsp;</th> */}
                  </tr>
                </thead>
                <tbody>
                <tr>
              {/* <div className="form-group"><input type="text" placeholder="Name" onChange={(e)=>{
                setSearch({...search,category_name:e.target.value})
              }}/></div> */}<td>
              <div className="form-group">
                <select onChange={(e)=>{
                  setSearch({
                    ...search,product_id:e.target.value ? e.target.value : null
                  })
                }}>
                 <option value=""> Select Product</option>
                  {ActiveProducts.map((cc)=><option value={cc.value}> {cc.label}</option>)}
                </select>
              </div>
              </td>
              <td></td>
              <td></td>
              <td></td>
              <td>
              <div className="form-group"><button type="button" className="flora-search-btn" onClick={()=>handlePageChange(1)}><i class="fa-solid fa-magnifying-glass"></i></button>
              <button type="button" className="flora-reload-btn" onClick={()=>router.reload()}><i class="fa-solid fa-rotate-right"></i></button>
              <div className="heading-right-content head-download-btn"><button type="button"  className="fill-button"  onClick={()=>downloadApi()}>Download</button></div>
</div></td>
              </tr>
                  
                {Categories?.length > 0 && Categories.map((cur)=>{
                    // console.log(cur)
                  return (
                <tr>
                  <td  data-label="Product">{cur.product_name}  </td>
                  <td  data-label="SKU">{cur?.product_id?.SKUCode ? cur?.product_id?.SKUCode :'-'}  </td>
                  <td  data-label="Added Quantity">{cur.productQuantity.$numberDecimal}  </td>
                  <td  data-label="Sold Quantity">{cur.bookingQuantity.$numberDecimal}  </td>
                  <td  data-label="Added Date">{<Moment format="DD/MM/YYYY">{cur?.created_at}</Moment>}  </td>
                  {/* <td></td> */}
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
            <h6 className="bottom-pagination">Per Page</h6>
            <select className="bottom-number-pagination" value={PerPage} onChange={(e)=>{
              setPerPage(e.target.value)
              setTimeout(()=>{
              handlePageChange(1, e.target.value)
              },500)
              }}>
              <option value='20'>20</option>
              <option value='50'>50</option>
              <option value='100'>100</option>
              <option value='200'>200</option>
              <option value='500'>500</option>
              <option value='1000'>1000</option>
            </select>

            {totalItemsCount > 0 &&
            <Pagination
                    hideNavigation
                    activePage={activePage}
                    itemsCountPerPage={PerPage}
                    totalItemsCount={totalItemsCount}
                    onChange={handlePageChange}
                  />}
          </div>
    }
          <footer></footer>
   </>
  )
} 