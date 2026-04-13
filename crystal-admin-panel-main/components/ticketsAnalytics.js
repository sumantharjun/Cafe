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


// export const getServerSideProps=async(context)=>{
//   try {
//     const cookies = parse(context.req.headers.cookie || '');
    
//     axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
//   let TicketData=  await axiosInstance.get('/analytics/tickets');

//     return{  
//                      props:{Tickets:TicketData.data,
                      // DashBoardPerformanceData:DashBoardPerformanceData.data
  //                   },
  //           }
  // } catch (error) {
  //   return {
  //     redirect: {
  //       destination: '/admin-login', // The route you want to navigate to
//         permanent: false, // Set this to true if the redirection is permanent
//       },
//     };
//   }
// }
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
const[ lastTwoHoursOpen, setLastTwoHoursOpen]= useState('')
const[yesterdayOpen, setYesterdayOpen] = useState('')
const[ twoToFourHoursOpen,setTwoToFourHoursOpen]= useState('');
const[fourToSixHoursOpen, setFourToSixHoursOpen] = useState('');
const[ lastTwoHoursWip, setLastTwoHoursWip]= useState('')
const[ twoToFourHoursWip,setTwoToFourHoursWip]= useState('');
const[fourToSixHoursWip, setFourToSixHoursWip] = useState('');
const[yesterdayWip, setYesterdayWip] = useState('')
const[ lastTwoHoursCheckNow, setLastTwoHoursCheckNow]= useState('')
const[ twoToFourHoursCheckNow,setTwoToFourHoursCheckNow]= useState('');
const[fourToSixHoursCheckNow, setFourToSixHoursCheckNow] = useState('');
const[yesterdayCheckNow, setYesterdayCheckNow] = useState('')

useEffect(()=>{
  getTicketsData();
  getComplaintsData();
},[])
const ticketoptions = {
  responsive: true,
  plugins: {
    legend: {
      position: 'top' ,
    },
    title: {
      display: true,
      text: 'Vendor Tickets',
    },
  },
};


const labels = ['Open', 'WIP', 'Check Now']
 const ticketData = {
  labels,
  datasets: [
    {
      id: 1,
      label: 'Last Two Hours',
     
      data:[`${lastTwoHoursOpen}`,`${lastTwoHoursWip}`, `${lastTwoHoursCheckNow}` ],
      backgroundColor: 'rgba(255, 99, 132, 0.5)'
    },
    {
      id: 2,
      label: 'Last two to four Hours',
      data: [`${twoToFourHoursOpen}`, `${twoToFourHoursWip}`, `${twoToFourHoursCheckNow}`],
      backgroundColor: 'rgba(53, 162, 235, 0.5)'
    },
    {
      id: 3,
      label: 'Last four to six Hours',
      data: [`${fourToSixHoursOpen}`, `${fourToSixHoursWip}`, `${fourToSixHoursCheckNow}`],
      backgroundColor:'rgba(75, 192, 192, 1)'
    },
    {
      id: 4,
      label: 'Yesterday',
      data: [`${yesterdayOpen}`, `${yesterdayWip}`, `${yesterdayCheckNow}`],
      backgroundColor: 'rgba(255, 159, 64, 1)'
    },
  ],
};



const getTicketsData= async ()=>{
  axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
  let TicketData=  await axiosInstance.get('/analytics/tickets');
  setLastTwoHoursOpen(TicketData.data.data[0].lastTwoHoursOpen);
 setTwoToFourHoursOpen(TicketData.data.data[0].TwoToFourHoursOpen);
 setFourToSixHoursOpen(TicketData.data.data[0].FourToSixHoursOpen);
 setYesterdayOpen(TicketData.data.data[0].yesterdayOpen);
 setLastTwoHoursWip(TicketData.data.data[0].lastTwoHoursWip)
 setTwoToFourHoursWip(TicketData.data.data[0].TwoToFourHoursWip)
 setFourToSixHoursWip(TicketData.data.data[0].FourToSixHoursWip);
 setYesterdayWip(TicketData.data.data[0].yesterdayWip);
  setLastTwoHoursCheckNow(TicketData.data.data[0].lastTwoHoursCheckNow);
  setTwoToFourHoursCheckNow(TicketData.data.data[0].TwoToFourHoursCheckNow);
 setFourToSixHoursCheckNow(TicketData.data.data[0].FourToSixHoursCheckNow);
 setYesterdayCheckNow(TicketData.data.data[0].yesterdayCheckNow);
  // console.log(lastTwoHoursOpen)

}

const getComplaintsData= async ()=>{
  axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
  let ComplaintData=  await axiosInstance.get('/analytics/complaints');
  
}

  useEffect(()=>{
    if(!cookie.get('adminToken')){
      router.push('/admin-login')
    }
  })
 
  
  
  return (
   

          <div className="flora-view edit-veiw-order">
                <h5 class="bottom-gap bold-text-color">Vendor Support Tickets</h5>
                <div className="flora-row-common large-bottom-gap">
                    <div className="flora-row-common  view-txt-list">
                     
                        <Bar options={ticketoptions} data={ticketData} />
                    </div>
                   
                   
                </div>
               
              
             
            </div>

            
  )
} 