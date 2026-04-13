import { useEffect, useState } from "react"

import Pagination from "react-js-pagination";
import axiosInstance from "@/axiosConfig";
import cookie from 'js-cookie';
import swal from "sweetalert";
import Loader from "@/components/loader";
import { useRouter } from "next/router";
import Modal from "react-bootstrap/Modal";
import Form from 'react-bootstrap/Form';
import Button from "react-bootstrap/Button";
import url from "@/config";
 


export default function Drivers(props) {
  const[fullPageLoading, setFullPageLoading]=useState(false)
  const[Images, setImages]=useState([])
  const[ImageForUpload, setImageForUpload]=useState('')



  const[search, setSearch]=useState({
    business_name:"",
    phone:"",
    email:"",
    city:"",
   
  })
  const[permissions, setPermissions] =useState('')
  useEffect(()=>{
        handlePageChange(1)
  },[])
const router=useRouter();
useEffect(()=>{
  if(!cookie.get('adminToken')){
    router.push('/admin-login')
  }
},[])

const handleCopyToClipboard = (text) => {
    const tempInput = document.createElement('input');
    tempInput.value = text;
    document.body.appendChild(tempInput);
    tempInput.select();
    document.execCommand('copy');
    document.body.removeChild(tempInput);
    // Optionally, you can provide user feedback (e.g., show a message)
    // swal("Copied to clipboard!", "", "success");
};

  const handlePageChange = async ()=>{
    setFullPageLoading(true)
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const Imagess = await axiosInstance.post('/admin/home_page/getAllImages',{})
    // console.log("111111 ",Imagess.data)
    setImages(Imagess.data.images)
    setFullPageLoading(false)
    
  }
  const uploadImage = async ()=>{
    setFullPageLoading(true)
    let obj = new FormData()
    obj.append('image', ImageForUpload)
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    const UploadedImages = await axiosInstance.post('/admin/home_page/uploadImages',obj)
    handlePageChange()
    if(UploadedImages.status == 200){
       swal(`Image Uploaded and URL is added on your Clipboard : ${url}/upload/${UploadedImages.data.data}`)
       handleCopyToClipboard(`${url}/upload/${UploadedImages.data.data}`)
    }
    
  }
 
  return (
    <>
        <div className="page-content">
        <div className="common-table-wrap">
          <div className="header-row flora-row-common">
            <div className="heading-left-content">
              <h1>Gallery</h1>
              
            </div>
            
            <div className="heading-right-content"><input type="file" onChange={(e)=>{
                setImageForUpload(e.target.files[0])
            }}/>
            {ImageForUpload && <button type="button" disabled={fullPageLoading}  className="fill-button"  onClick={()=>{uploadImage()}}>Upload</button>}
            </div>

          </div>
          <div className='customer_address_card flora-row-common order-select customer-edit-page' >
        {Images.length > 0 && Images.map((cc)=>{
            return (
                <div className='flora-third-col bottom-gap' style={{width:"15%",position:'relative'}} >
                    <a href={`${url}/upload/${cc}`} target="_blank">

                <img src={`${url}/upload/${cc}`} height={100} />
                    </a>
                <div style={{position:'absolute', right:0, top:0}}>
            <button onClick={() => handleCopyToClipboard(`${url}/upload/${cc}`)}><i class="fa-solid fa-copy"></i></button>
        </div>            </div>
            )
        })}
      </div>
            <div className="table-data scroll-x-common-desktop-view">
            {fullPageLoading ? 
            <Loader/> :
            <>
             
              </>
              }
              </div>
            </div>
          
          </div>
   </>
  )
} 