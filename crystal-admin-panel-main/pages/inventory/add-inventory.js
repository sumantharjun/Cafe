import React, { useEffect, useState } from 'react';
import Select from "react-select";
import swal from "sweetalert";
import cookie from 'js-cookie';
import { CKEditor } from 'ckeditor4-react';
import { useRouter } from 'next/router';
import axiosInstance from '@/axiosConfig';
import Cookies from 'js-cookie';
import Head from 'next/head';

function Addproduct() {
  const[ActiveProducts, setActiveProducts]= useState([]);
  const[Vendors, setVendors]= useState([]);
  const[SelectedVendors, setSelectedVendors]= useState([]);
  const[product_data, setproduct_data]= useState([]);


  const router = useRouter();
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
  const getAllVendors= async () =>{
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const Vendorr = await axiosInstance.post('/admin/vendor/GetAll',{limit:200,skip:0});
    setVendors(Vendorr.data.data.map((cur)=>{
      return {
        value:cur?._id,
        label:cur?.business_name
      }
    }))
  }
  const addInventory = async () =>{
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const Vendorr = await axiosInstance.post('/inventoryfi/AddOne',{product_data});
    if(Vendorr.status == 200){
      // swal('Inventory Added')
      swal({
        title:'Success',
        text:'Inventory added',
        icon:'success',
        button:'Ok',
        timer:3000
      })
      router.push('/inventory')
    
    }else{
      swal('Something went wrong')
    }
  }
 
  useEffect(()=>{
    getAllActiveProducts()
    getAllVendors()
  },[])


  


 
 
  return (
    <>
    <Head>
    <script src="https://cdn.ckeditor.com/4.17.1/standard/ckeditor.js"></script>
    <link rel="stylesheet" href="https://cdn.ckeditor.com/4.17.1/standard/ckeditor.css"/>
    </Head>
    <div className="page-content">
      <div className="header-row flora-row-common">
        <div className="heading-left-content">
          {/* <h1>Add Product</h1> */}
        </div>
        <div className="heading-right-content">
          <button className="fill-button" onClick={() => router.back()}>Back</button>
        </div>
      </div>
      <div className="grey-form-wrp">
        <form onSubmit={(e) => {
          e.preventDefault();
          console.log(product_data)
        }}>
       
          <div className="grey-heading-box meta-details">
            {/* <h5 className="bottom-gap bold-text-color">Product Metadata</h5> */}
            <div className="flora-row-common">
             
            <div className="flora-one-col">
                <div className="form-group">
                  <label className="bold-text-color"> Select Product</label>
                  <Select
                  className="form-control"
                    defaultValue={[]}
                    isMulti
                    name="Select Related Products"
                    options={ActiveProducts}
                    onChange={(product)=>{
                          setproduct_data(product.map((pro)=>{
                            return {
                              ...pro,
                              vendors:pro.product_vendors.map((venn)=>{
                                return {
                                  label:venn.business_name,
                                  value:venn._id
                                }
                              })
                            }
                          })
                            )
                    }}
                  />
                </div>
              </div>
              <div className="flora-one-col">
                {product_data.length > 0 && 
                 <table className="common-table product-add-price-data inner-table-flora" cellPadding="0" cellSpacing="0" align="left" width="100%">
                 <thead>
                   <tr>
                   <th scope="col">Product</th>
                   <th scope="col">Vendors</th>
                   </tr>
                 </thead>
                 <tbody>
                   
                 {product_data?.length > 0 && product_data.map((cur, innn)=>{
                   return (
                 <tr>
                   <td  data-label="Product">{cur.label}  </td>
                   <td  data-label="Vendors"> 
                   <div className="flora-row-common invertory-ro-common">
                   <div className="inventory-left-section">
                   <Select
                  className="form-control"
                    defaultValue={[]}
                    isMulti
                    name="Select Vendors"
                    options={cur.vendors}
                    onChange={(vendors)=>{
                      let arrrr = [...product_data]
                      let objjj = {...cur}
                      objjj["SelectedVendor"] = vendors.map((ven)=>{
                        return ({
                          name:ven.label,
                          amount:"",
                          quantity:"",
                          _id:ven.value
                        })
                      })
                      arrrr[innn] = objjj
                      setproduct_data(arrrr)
                    }}
                  />
                   </div>
                   <div className="inventory-right-section">
                   <table className="common-table" cellPadding="0" cellSpacing="0" align="left" width="100%">
                 <thead>
                   <tr>
                   <th scope="col">Vendor</th>
                   <th scope="col">Quantity</th>
                   <th scope="col">Amount</th>
                   </tr>
                 </thead>
                 <tbody>
                  {
                    cur?.SelectedVendor && cur?.SelectedVendor.map((v, innnn)=>{ return (
                        <tr>
                    <th> {v.name} </th>
                    <th> <input type='number' value={v.quantity} onChange={(ee)=>{
                      let arrrr = [...product_data]
                      let arrrr2 = {...cur}
                      let obj = {
                        ...v
                      }
                      obj["quantity"] = ee.target.value
                      arrrr2['SelectedVendor'][innnn] = {...obj}
                      arrrr[innn] == arrrr2
                      setproduct_data(arrrr)
                      
                    }}/> </th>
                    <th> <input type='number' value={v.amount} onChange={(ee)=>{
                      let arrrr = [...product_data]
                      let arrrr2 = {...cur}
                      let obj = {
                        ...v
                      }
                      obj["amount"] = ee.target.value
                      arrrr2['SelectedVendor'][innnn] = {...obj}
                      arrrr[innn] == arrrr2
                      setproduct_data(arrrr)
                      
                    }}/> </th>
                  </tr>
                      )
                    })
                  }
                 
                  </tbody>
                  </table>
                   </div>
                   </div>
                   </td>
                 </tr>
                   )
                 })}
                 </tbody>
               </table>
                }
              </div>
            </div>
          </div>

          <button className="fill-button" type="submit" onClick={addInventory}>Submit</button>
        </form>
      </div>
    </div>
    </>
  );
}

export default Addproduct;
