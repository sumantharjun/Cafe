import axiosInstance from "@/axiosConfig";
import Loader from "@/components/loader"
import { useRouter } from "next/router";
import { useEffect, useState } from "react"
import swal from "sweetalert";
import cookie from 'js-cookie'

export default function Home() {
  const router = useRouter()
  const[fullPageLoading, setFullPageLoading]=useState(false)
  const[profile, setProfile]=useState({})
 
  // const getProfile = async ()=> {
  //   setFullPageLoading(true)
  //   axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
  //   let response = await axiosInstance.get("/vendor/profile")
  //   setProfile(response.data.data)
  //   setFullPageLoading(false)
  // }
 
  // useEffect(()=>{
  //   getProfile()
  // },[])

  return (
    <></>
  )
} 