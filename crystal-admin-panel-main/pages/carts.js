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
import { Address } from "@/address";
// export const getServerSideProps=async(context)=>{
//   try {
//     const cookies = parse(context.req.headers.cookie || '');
//     const Carts = await axiosInstance.post('/vendor/getDriver',{limit:20,skip:0,headers: { Authorization: `Bearer ${cookies.adminToken}`, },})
//     return{  
//              props:{Carts:Carts.data},
//     }
//   } catch (error) {
//     console.log(error)
//     await cookie.remove('adminToken')
//     return {
//       redirect: {
//         destination: '/admin-login', // The route you want to navigate to
//         permanent: false, // Set this to true if the redirection is permanent
//       },
//     };
//   }
 

// }
export default function Carts(props) {
  const router = useRouter()
  const[fullPageLoading, setFullPageLoading]=useState(false)
  const[activePage, setActivePage]=useState(1)
  const[totalItemsCount, setTotalItemsCount]=useState(0)
  const[Carts, setCarts]=useState([])
  const[search, setSearch]=useState({})
  const[PerPage,setPerPage] = useState(20)
  const[permissions, setPermissions] = useState('');
 
  const handlePageChange = async (page,count)=>{
    let perrpage = count ? count : PerPage
    setActivePage(page)
    setFullPageLoading(true)
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const Carts = await axiosInstance.post('/admin/AbandonedCart',{...search,limit:perrpage,skip:(page -1)*perrpage})
    setCarts(Carts.data.data)
    setTotalItemsCount(Carts.data.count)
    setFullPageLoading(false)
  }
 
  useEffect(()=>{
    if(cookie.get('permissions') && cookie.get('adminToken') ){
      let per=cookie.get('permissions');
      setPermissions(JSON.parse(per))
      
    
      if(!JSON.parse(per).includes('viewListOfAbandonedCarts')){
        // router.push('/404')
      }else{
        handlePageChange(1)
       
      }
     
    }else if(!cookie.get('adminToken') || !cookie.get('permissions') ){
      router.push('/admin-login')
    }
    // if(!cookie.get('adminToken')){
     
    // }
    // handlePageChange(1)
  },[])

const downloadApi = async () =>{
  
  axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
  try{
    const response = await axiosInstance.post(`/admin/AbandonedCartDownloadExcel`);
 
    if (response && response.data) {
      const blob = new Blob([response.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = "AbandonedCarts.csv";
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      swal({
        title: "Abandoned cart data downloaded, successfully",
        text: "Check the downloads folder",
        icon: "success",
        button:'Ok'
      })
    } else {
      swal("No CSV data found in the response");
    }
  
  }catch(err){
  swal({
    title:'Error',
    text:err.response.data.message,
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
              <h1>Abandoned Carts ({totalItemsCount})</h1>

            </div>
            <div className="heading-right-content"><button type="button"  className="fill-button"  onClick={()=>downloadApi()}>Download CSV</button></div>

          </div>
            <div className="table-data filter-top-first-row scroll-x-common-desktop-view">
            {fullPageLoading ? 
            <Loader/> :
            <>
               <form onSubmit={(e) => {
      e.preventDefault(); 
      handlePageChange(1); 
    }}>  
              <table className="common-table wrap-data-table" cellPadding="0" cellSpacing="0" align="left" width="100%">
                <thead>
                  <tr>
                  <th scope="col">User Name</th>
                  <th scope="col">User Email</th>
                  <th scope="col">User Phone</th>
                  <th scope="col">Cart Total</th>
                  <th scope="col">Last Update</th>
                  <th scope="col">Products</th>
                  <th scope="col">Shipping Address</th>
                  <th scope="col">Coupons</th>
                  <th scope="col">Payment Method</th>
                 
                  <th scope="col">Occasion</th>
                  <th scope="col">Delivery Date</th>
                  <th scope="col">Delivery Time</th>
                  <th scope="col">Delivery Method</th>
                  <th scope="col">Delivery Charges</th>
                  <th scope="col">Extra Delivery Charges</th>
                  <th></th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
<td></td>
                  
<td>  <div className="form-group"><input type="text" placeholder="Email" onChange={(e)=>{
                setSearch({...search,email:e.target.value})
              }}/></div></td> 
              <td>  <div className="form-group"><input type="text" placeholder="Mobile" onChange={(e)=>{
                setSearch({...search,mobile:e.target.value})
              }}/></div></td> 
            <td>  <div className="form-group"><input type="number" placeholder="From" onChange={(e)=>{
                setSearch({...search,cartTotalFrom:Number(e.target.value)})
              }}/></div>
              <div className="form-group"><input type="number" placeholder="To" onChange={(e)=>{
                setSearch({...search,cartTotalTo:Number(e.target.value)})
              }}/></div>
              </td>
              <td><div className="form-group"><input type="Date" placeholder="From" onChange={(e)=>{
                setSearch({...search,dateFrom:e.target.value})
              }}/></div>
              <div className="form-group"><input type="Date" placeholder="To" onChange={(e)=>{
                setSearch({...search,dateTo:e.target.value})
              }}/></div></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              
              <td></td>
<td> <div className="form-group"><button  className="flora-search-btn" onClick={()=>handlePageChange(1)}><i class="fa-solid fa-magnifying-glass"></i></button>
              <button type="button" className="flora-reload-btn" onClick={()=>router.reload()}><i class="fa-solid fa-rotate-right"></i></button>
</div></td>


                  </tr>
                {Carts?.length > 0 && Carts.map((cur)=>{
                  return (
                <tr>
                  <td data-label="User Name">{cur.userName}</td>
                  <td  data-label="User Email">{cur.userEmail}  </td>
                  <td  data-label="User Phone">{cur.userMobile}  </td>
                  <td  data-label="Cart Total">{cur.prices?.grand_total}  </td>
                  <td  data-label="Last Update"><Moment format="'MMMM Do YYYY, h:mm:ss a'">{cur?.updatedAt}</Moment> </td>
                  <td  data-label="Products" className="cart-product-detail">{cur.CartDetail.map((cc)=>{
                    return (
                        <><span>{cc.product_name} - {cc.qty}</span></>
                    )
                  })}  </td>
                  <td data-label='Shipping Address' className="cart-address-wrp"> <Address address={cur.shipping_address}/></td>
                  <td data-label='Coupon'>{cur.applied_coupons}</td>
                  <td data-label='Payment Method'>{cur. selected_payment_method}</td>
                  <td data-label='Occasion'>{cur.occasion}</td>
                 
                  <td data-label='Delivery Date '><Moment format="YYYY-MM-DD">{cur.DeliveryDate}</Moment></td>
                  <td data-label='Delivery Time '>{cur.DeliveryTime}</td>
               
                  <td data-label='Delivery Method'>{cur.deliverySlot}</td>
                  <td data-label='Delivery Charges'>{cur.deliveryCharges}</td>
                  <td data-label='Extra Delivery Charges'>{cur.extraDeliveryCharges}</td>
                  <td></td>
                </tr>
                  )
                })}
                
                </tbody>
              </table>
              </form>
              {Carts?.length == 0 && <h6 className="no-data-table">No record found</h6>}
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
                    itemsCountPerPage={20}
                    totalItemsCount={totalItemsCount}
                    onChange={handlePageChange}
                  />}
          </div>
          <footer></footer>
   </>
  )
} 