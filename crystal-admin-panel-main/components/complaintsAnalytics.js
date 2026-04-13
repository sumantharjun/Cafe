import React from 'react';
import { useEffect, useState } from "react"
import cookie from 'js-cookie';
import { useRouter } from "next/router";
import axiosInstance from "@/axiosConfig";
import { parse } from 'cookie';
import Loader from "@/components/loader";
import { Modal } from "react-bootstrap";


import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

// import faker from 'faker';



ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);






export default function Home(props) {
const router = useRouter();
const[ lastTwoHoursOpen, setlastTwoHoursOpen]= useState('');
const[ lastTwoHoursWip, setlastTwoHoursWip]= useState('')

const [lastTwoHoursResolved, setlastTwoHoursResolved]= useState('');
const[ lastTwoHoursClosed, setlastTwoHoursClosed]= useState('');
const[ fourToTwelveHoursWip, setfourToTwelveHoursWip]= useState('');
const[ fourToTwelveHoursOpen, setfourToTwelveHoursOpen]= useState('');
const[ fourToTwelveHoursResolved, setfourToTwelveHoursResolved]= useState('');
const[ fourToTwelveHoursClosed, setfourToTwelveHoursClosed]= useState('');
const[twelveTo48HoursWip, settwelveTo48HoursWip]= useState('');
const[twelveTo48HoursOpen, settwelveTo48HoursOpen]= useState('')
const[twelveTo48HoursResolved, settwelveTo48HoursResolved]= useState('');
const[twelveTo48HoursClosed, settwelveTo48HoursClosed]= useState('');
const[ DMinus2Wip,setDMinus2Wip]= useState('');
const[ DMinus2Open,setDMinus2Open]= useState('');
const[ DMinus2Resolved,setDMinus2Resolved]= useState('');
const[ DMinus2Closed,setDMinus2Closed]= useState('');





useEffect(()=>{
  
  getComplaintsData();
},[])


const complaintsOptions= {
  responsive: true,
  plugins: {
    legend: {
      position: 'top' ,
    },
    title: {
      display: true,
      text: 'Customer Complaints',
    },
  },
}
const labels = ['Open', 'WIP', 'Resolved', 'Closed']
const data = {
  labels,
  datasets: [
    {
      id: 1,
      label: 'Last Two Hours',
      data: [lastTwoHoursOpen, lastTwoHoursWip, lastTwoHoursResolved, lastTwoHoursClosed],
      backgroundColor: 'rgba(255, 99, 132, 0.5)'
    },
    {
      id: 2,
      label: 'Last Four to Twelve Hours',
      data: [fourToTwelveHoursOpen, fourToTwelveHoursWip, fourToTwelveHoursResolved, fourToTwelveHoursClosed],
      backgroundColor: 'rgba(53, 162, 235, 0.5)'
    },
    {
      id: 3,
      label: 'Last Twelve to twenty Four Hours',
      data: [twelveTo48HoursOpen, twelveTo48HoursWip, twelveTo48HoursResolved, twelveTo48HoursClosed],
      backgroundColor:'rgba(75, 192, 192, 1)'
    },
    {
      id: 4,
      label: 'D-2',
      data: [DMinus2Open, DMinus2Wip, DMinus2Resolved, DMinus2Closed],
      backgroundColor: 'rgba(255, 159, 64, 1)'
    },
  ],
};





const getComplaintsData= async ()=>{
  try{

  
  axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
  let ComplaintData=  await axiosInstance.get('/analytics/complaints');
  setlastTwoHoursOpen(ComplaintData.data.data[0].lastTwoHoursOpen);
  setlastTwoHoursWip(ComplaintData.data.data[0].lastTwoHoursWip);
  setlastTwoHoursResolved(ComplaintData.data.data[0].lastTwoHoursResolved);
  setlastTwoHoursClosed(ComplaintData.data.data[0].lastTwoHoursClosed);
  setfourToTwelveHoursWip(ComplaintData.data.data[0].fourToTwelveHoursWip);
  setfourToTwelveHoursOpen(ComplaintData.data.data[0].fourToTwelveHoursOpen);
  setfourToTwelveHoursResolved(ComplaintData.data.data[0].fourToTwelveHoursResolved);
  setfourToTwelveHoursClosed(ComplaintData.data.data[0].fourToTwelveHoursClosed);
 settwelveTo48HoursWip(ComplaintData.data.data[0].twelveTo48HoursWip);
 settwelveTo48HoursOpen(ComplaintData.data.data[0].twelveTo48HoursOpen);
 settwelveTo48HoursResolved(ComplaintData.data.data[0].twelveTo48HoursResolved);
 settwelveTo48HoursClosed(ComplaintData.data.data[0].twelveTo48HoursClosed);
 setDMinus2Wip(ComplaintData.data.data[0].DMinus2Wip);
 setDMinus2Open(ComplaintData.data.data[0].DMinus2Open);
 setDMinus2Closed(ComplaintData.data.data[0].DMinus2Closed);
 setDMinus2Resolved(ComplaintData.data.data[0].DMinus2Resolved);
  }
  catch(err){
    
  }
  

  
}

  useEffect(()=>{
    if(!cookie.get('adminToken')){
      router.push('/admin-login')
    }
  })
 
  
  
  return (
   

          <div className="flora-view edit-veiw-order">
                <h5 class="bottom-gap bold-text-color">Customer Complaints</h5>
                <div className="flora-row-common large-bottom-gap">
                    <div className="flora-row-common  view-txt-list">
                     
                        <Bar options={complaintsOptions} data={data} />
                    </div>
                   
                   
                </div>
               
              
             
            </div>

           
          
  )
} 