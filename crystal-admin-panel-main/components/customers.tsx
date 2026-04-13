
import React from 'react';
import { useEffect, useState } from "react"
import cookie from 'js-cookie';
import { useRouter } from "next/router";
import axiosInstance from "@/axiosConfig";
import { parse } from 'cookie';
import Loader from "@/components/loader";
import { Modal } from "react-bootstrap";
import swal from 'sweetalert';

import { MouseEvent, useRef } from 'react';
import type { InteractionItem } from 'chart.js';

import {
  Chart as ChartJS,
  LinearScale,
  CategoryScale,
  BarElement,
  PointElement,
  LineElement,
  Legend,
  Tooltip,
} from 'chart.js';
import {
  Chart,
  getDatasetAtEvent,
  getElementAtEvent,
  getElementsAtEvent,
} from 'react-chartjs-2';


ChartJS.register(
  LinearScale,
  CategoryScale,
  BarElement,
  PointElement,
  LineElement,
  Legend,
  Tooltip
);




export default function Home(props) {
const router = useRouter();
const[monthTotal,setmonthTotal]=useState('')
const[monthNew,setmonthNew]=useState('');
const[monthOld,setmonthOld]=useState('')
const[monthCorporate,setmonthCorporate]=useState('')
const[month1Total,setmonth1Total]= useState('')
const[month1New,setmonth1New]=useState('')
const[month1Old,setmonth1Old]=useState('');
const[month1Corporate,setmonth1Corporate]=useState('')

const[month2Total,setmonth2Total]= useState('')
const[month2New,setmonth2New]=useState('')
const[month2Old,setmonth2Old]=useState('');
const[month2Corporate,setmonth2Corporate]=useState('')

const[month3Total,setmonth3Total]= useState('')
const[month3New,setmonth3New]=useState('')
const[month3Old,setmonth3Old]=useState('');
const[month3Corporate,setmonth3Corporate]=useState('')

const[month4Total,setmonth4Total]= useState('')
const[month4New,setmonth4New]=useState('')
const[month4Old,setmonth4Old]=useState('');
const[month4Corporate,setmonth4Corporate]=useState('')


const[month5New,setmonth5New]=useState('')
const[month5Old,setmonth5Old]=useState('');
const[month5Corporate,setmonth5Corporate]=useState('')
const[month5Total,setmonth5Total]= useState('')
const[month6Total,setmonth6Total]= useState('')
const[month6New,setmonth6New]=useState('')
const[month6Old,setmonth6Old]=useState('');
const[month6Corporate,setmonth6Corporate]=useState('')



useEffect(()=>{
  getTicketsData();

  repeatOrders();
 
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


const options = {
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };
  
  const labels = ['M-6', 'M-5', 'M-4', 'M-3', 'M-2', 'M-1', 'M'];
const data = {
    labels,
    datasets: [
      {
        type: 'line' ,
        label: 'Total Customers',
        borderColor: 'rgb(255, 99, 132)',
        borderWidth: 2,
        fill: false,
        // data: labels.map(() => faker.datatype.number({ min: -1000, max: 1000 })),
        data:[`${month6Total}`,`${month5Total}`,`${month4Total}`,`${month3Total}`,`${month2Total}`,`${month1Total}`,`${monthTotal}`]
      },
      {
        type: 'bar' ,
        label: 'Old',
        backgroundColor: 'rgb(75, 192, 192)',
        // data: labels.map(() => faker.datatype.number({ min: -1000, max: 1000 })),
        data:[`${month6Old}`,`${month5Old}`,`${month4Old}`,`${month3Old}`,`${month2Old}`,`${month1Old}`,`${monthOld}`],
        borderColor: 'white',
        borderWidth: 2,
      },
      {
        type: 'bar' ,
        label: 'New',
        backgroundColor: 'rgb(53, 162, 235)',
        // data: labels.map(() => faker.datatype.number({ min: -1000, max: 1000 })),
        data:[`${month6New}`,`${month5New}`,`${month4New}`,`${month3New}`,`${month2New}`,`${month1New}`,`${monthNew}`]
      },
      {
        type: 'bar' ,
        label: 'corporate',
        backgroundColor: 'rgb(255, 159, 64, 1)',
        data:[`${month6Corporate}`,`${month5Corporate}`, `${month4Corporate}`, `${month3Corporate}`,`${month2Corporate}`, `${month1Corporate}`, `${monthCorporate}`]
        // data: labels.map(() => faker.datatype.number({ min: -1000, max: 1000 })),
      },
    ],
  };



const getTicketsData= async ()=>{
  try{

    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    let TicketData=  await axiosInstance.get('/analytics/customerBase');
    setmonthTotal(TicketData?.data?.data[0]?.monthTotal)
    setmonthNew(TicketData?.data?.data[0]?.monthNew)
    setmonthOld(TicketData?.data?.data[0]?.monthOld)
    setmonthCorporate(TicketData?.data?.data[0]?.monthCorporate)
    setmonth1Total(TicketData?.data?.data[0]?.month1Total)
    setmonth1New(TicketData?.data?.data[0]?.month1New);
    setmonth1Old(TicketData?.data?.data[0]?.month1Old);
    setmonth1Corporate(TicketData?.data?.data[0]?.month1Corporate)
    setmonth2Total(TicketData?.data?.data[0]?.month2Total)
    setmonth2New(TicketData?.data?.data[0]?.month2New);
    setmonth2Old(TicketData?.data?.data[0]?.month2Old);
    setmonth2Corporate(TicketData?.data?.data[0]?.month2Corporate)
    setmonth3Total(TicketData?.data?.data[0]?.month3Total)
    setmonth3New(TicketData?.data?.data[0]?.month3New);
    setmonth3Old(TicketData?.data?.data[0]?.month3Old);
    setmonth3Corporate(TicketData?.data?.data[0]?.month3Corporate)
    setmonth4Total(TicketData?.data?.data[0]?.month4Total)
    setmonth4New(TicketData?.data?.data[0]?.month4New);
    setmonth4Old(TicketData?.data?.data[0]?.month4Old);
    setmonth4Corporate(TicketData?.data?.data[0]?.month4Corporate)
    setmonth5Total(TicketData?.data?.data[0]?.month5Total)
    setmonth5New(TicketData?.data?.data[0]?.month5New);
    setmonth5Old(TicketData?.data?.data[0]?.month5Old);
    setmonth5Corporate(TicketData?.data?.data[0]?.month5Corporate)
    setmonth6Total(TicketData?.data?.data[0]?.month6Total)
    setmonth6New(TicketData?.data?.data[0]?.month6New);
    setmonth6Old(TicketData?.data?.data[0]?.month6Old);
    setmonth6Corporate(TicketData?.data?.data[0]?.month6Corporate)
  }catch(err){
  
  }
  // console.log(lastTwoHoursOpen)

}




const repeatOrders = async ()=>{
  try{

    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    let TicketData=  await axiosInstance.get('/analytics/repeatedUsers');
  }catch(err){
    console.log('Something went wrong while fetching repeated customers')
  }
 
}


  useEffect(()=>{
    if(!cookie.get('adminToken')){
      router.push('/admin-login')
    }
  })
 
  const printDatasetAtEvent = (dataset: InteractionItem[]) => {
    if (!dataset.length) return;

    const datasetIndex = dataset[0].datasetIndex;

    console.log(data.datasets[datasetIndex].label);
  };

  const printElementAtEvent = (element: InteractionItem[]) => {
    if (!element.length) return;

    const { datasetIndex, index } = element[0];

    console.log(data.labels[index], data.datasets[datasetIndex].data[index]);
  };

  const printElementsAtEvent = (elements: InteractionItem[]) => {
    if (!elements.length) return;

    console.log(elements.length);
  };

  const chartRef = useRef<ChartJS>(null);

  const onClick = (event: MouseEvent<HTMLCanvasElement>) => {
    const { current: chart } = chartRef;

    if (!chart) {
      return;
    }

    printDatasetAtEvent(getDatasetAtEvent(chart, event));
    printElementAtEvent(getElementAtEvent(chart, event));
    printElementsAtEvent(getElementsAtEvent(chart, event));
  };
  
  return (
   

   
   
        <div className="flora-half-col view-txt-list">
          <h5 class="bottom-gap bold-text-color">Customers</h5>
          <Chart
            ref={chartRef}
            type='bar'
            onClick={onClick}
            options={options}
            data={data}
          />
        
      </div>
   
    
             
            
           

            
  )
} 