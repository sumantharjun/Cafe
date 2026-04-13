import { useEffect, useState } from "react"
import { CKEditor } from 'ckeditor4-react';
import axiosInstance from "@/axiosConfig";
import cookie from 'js-cookie';
import Loader from "@/components/loader";
import { useRouter } from "next/router";
import Head from "next/head";
import Switch from "react-switch";
import swal from "sweetalert";

 


export default function Drivers(props) {
  const[fullPageLoading, setFullPageLoading]=useState(false)
  const[Name, setName]=useState("")
  const[Title, setTitle]=useState("")
  const[MetaTitle, setMetaTitle]=useState("")
  const[MetaDiscription, setMetaDiscription]=useState("")
  const[MetaKeywords, setMetaKeywords]=useState("")
  const[Image, setActivePage]=useState("")
  const[Content, setContent]=useState('')
  const[Status, setStatus]=useState('')

 

const router=useRouter();
useEffect(()=>{
  if(!cookie.get('adminToken')){
    router.push('/admin-login')
  }
},[])

  const AddPage = async (id)=>{
    setFullPageLoading(true)
    const formDataObject = new FormData();
    formDataObject.append('name', Name);
    formDataObject.append('title', Title);
    formDataObject.append('detail', Content);
    formDataObject.append('meta_title', MetaTitle);
    formDataObject.append('meta_desc', MetaDiscription);
    formDataObject.append('meta_keywords', MetaKeywords);
    formDataObject.append('image', Image);
    formDataObject.append('status', Status);
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    let response = await axiosInstance.post('/admin/page/AddOne',formDataObject)
    if(response.status == 201){
        swal("New Page added")
        router.push("/pages")
    }else{
        swal("Something went wrong")
    }
  }
  return (
    <>
    <Head>
    <script src="https://cdn.ckeditor.com/4.17.1/standard/ckeditor.js"></script>
    <link rel="stylesheet" href="https://cdn.ckeditor.com/4.17.1/standard/ckeditor.css"/>
    </Head>
        <div className="page-content">
        <div className="common-table-wrap">
          <div className="header-row flora-row-common">
            <div className="heading-left-content">
              <h1>Add Pages</h1>
            </div>
            <div className="heading-right-content">
              <button onClick={()=>router.back()} className="fill-button">Back</button>
            </div> 
          </div>
          <div class="grey-form-wrp">
            <form onSubmit={(e)=>{
              e.preventDefault()
              AddPage()
            }}>
                  <div className="grey-heading-box">
                    <div className="flora-row-common"> 
                        <div className="flora-third-col bottom-gap"> 
                          <div className="form-group">
                            <label className="bold-text-color ">Page Name*</label>
                            <input type="text" className="form-control" required value={Name} onChange={(e)=>{
                              setName(e.target.value)}}
                            />
                            
                          </div>
                        </div>
                        {/* <div className="flora-half-col bottom-gap">
                          <div className="form-group">
                            <label className="bold-text-color ">Page Title*</label>
                            <input type="text" className="form-control" required value={Title} onChange={(e)=>{
                              setTitle(e.target.value)}}
                            />
                            
                          </div>
                        </div> */}
                        <div className="flora-third-col bottom-gap">
                          <div className="form-group">
                            <label className="bold-text-color ">Meta Title</label>
                            <input type="text" className="form-control" value={MetaTitle} onChange={(e)=>{
                              setMetaTitle(e.target.value)}}
                            />
                            
                          </div>
                        </div>
                        <div className="flora-third-col bottom-gap">
                          <div className="form-group">
                            <label className="bold-text-color ">Meta Description</label>
                            <input type="text" className="form-control"  value={MetaDiscription} onChange={(e)=>{
                              setMetaDiscription(e.target.value)}}
                            />
                            
                          </div>
                        </div>
                        <div className="flora-third-col bottom-gap">
                          <div className="form-group">
                            <label className="bold-text-color ">Meta Keywords</label>
                            <input type="text" className="form-control"  value={MetaKeywords} onChange={(e)=>{
                              setMetaKeywords(e.target.value)}}
                            />
                            
                          </div>
                        </div>
                        
                        {/* <div className="flora-half-col bottom-gap">
                          <div className="form-group">
                            <label className="bold-text-color ">Image</label>
                            <input type="file" className="form-control" onChange={(e)=>{
                              setName(e.target.files[0])
                            }}  />
                            
                          </div>
                        </div> */}
                        <div className="flora-third-col bottom-gap">
                          <div className="form-group switch-statsu-full">
                            <label className="bold-text-color ">Status</label>
                            <Switch checked={Status} onChange = {(e)=>setStatus(e)} disabled={false} height={30}
                              width={60}
                              id="normal-switch"
                            />
                            
                          </div>
                        </div>
                        <div className="flora-one-col">
                <div className="form-group">
                  <label className="bold-text-color"> Content{" "}</label>
                  <CKEditor 
                   config={{
                    allowedContent: true,
                  }}
                   initData="" 
                   data={Content}
                   onChange={(e)=>{
                    setContent(e.editor.getData())
                   }}
                   />
                </div>
              </div>
                    </div>
                  </div>
               
                  <button className="fill-button" type="submit">Submit</button>
            </form>
          </div>
            </div>
          </div>
        
   </>
  )
} 