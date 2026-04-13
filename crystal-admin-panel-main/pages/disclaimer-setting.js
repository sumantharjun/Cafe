import { useEffect, useState } from "react"
import axiosInstance from "@/axiosConfig";
import cookie from 'js-cookie';
import Loader from "@/components/loader";
import { useRouter } from "next/router";
import Head from "next/head";
import Switch from "react-switch";
import swal from "sweetalert";

 


export default function Drivers(props) {
  const[Setting, setSetting]=useState({})
  const[permissions, setPermissions]= useState()

 

const router=useRouter();
const getSettings = async ()=>{
    let response = await axiosInstance.get('/maintenance/get')
    setSetting(response.data.data)
}
useEffect(()=>{
  if(cookie.get('permissions') && cookie.get('adminToken')){
    

   let per=cookie.get('permissions');
      setPermissions(JSON.parse(per))
      if(!JSON.parse(per).includes('addMaintenanceDisclaimer')){
        // router.push('/404')
      }else{

        getSettings()
      }
    }
  else{
    router.push('/admin-login')
  }
  
},[])

  const submitSetting = async ()=>{
    try{

      var requestData = new FormData();
      requestData.append("status", Setting.status);
      requestData.append("banner", Setting?.banner);
      requestData.append("disclaimer", Setting.disclaimer);
      requestData.append("id", Setting?._id)
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
      let response = await axiosInstance.post('/maintenance/update',requestData)
      if(response.status == 200){
          swal("Settings updated")
      }
    }catch(err){
      // console.log("555", err)
      swal({
        title:'Error',
        text:err?.response?.data?.data ? err.response.data.data : err.message,
        button:'Ok'
      })
    }
    
  }
  return (
    <>
        <div className="page-content">
        <div className="common-table-wrap">
          <div className="header-row flora-row-common">
            <div className="heading-left-content">
              <h1>Disclaimer Setting</h1>
            </div>
            <div className="heading-right-content">
              <button onClick={()=>router.back()} className="fill-button">Back</button>
            </div> 
          </div>
          <div class="grey-form-wrp">
            <form onSubmit={(e)=>{
              e.preventDefault()
              submitSetting()
            }}>
                  <div className="grey-heading-box">
                    <div className="flora-row-common">
                    <div className="flora-one-col ">
                          <div className="form-group">
                            <label className="bold-text-color ">Text</label>
                            <input type="text" className="form-control" value={Setting?.disclaimer} onChange={(e)=>{
                              setSetting((oldState)=>{
                                return {
                                    ...oldState,
                                    disclaimer:e.target.value
                                }
                            })
                            }}
                            />
                            
                          </div>
                        </div>
                        {/* <div className="flora-two-col ">
                          <div className="form-group">
                            <label className="bold-text-color ">Maintenance Status</label>
                            <Switch checked={Setting?.status} onChange = {(e)=>{
                                setSetting((oldState)=>{
                                    return {
                                        ...oldState,
                                        status:e
                                    }
                                })
                            }} disabled={false} height={30}
                              width={60}
                              id="normal-switch"
                            />
                            
                          </div>
                        </div>
                        <div className="flora-two-col ">
                          <div className="form-group">
                            <label className="bold-text-color ">Maintenance Image</label>
                            <input type="file" className="form-control"  onChange={(e)=>{
                              setSetting((oldState)=>{
                                return {
                                    ...oldState,
                                    banner:e.target.files[0]
                                }
                            })
                            }}
                            />
                            
                          </div>
                        </div> */}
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