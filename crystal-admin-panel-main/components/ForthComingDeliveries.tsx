
import React from 'react';
import { useEffect, useState } from "react"
import cookie from 'js-cookie';
import { useRouter } from "next/router";
import axiosInstance from "@/axiosConfig";
import { parse } from 'cookie';
import Loader from "@/components/loader";
import { Modal } from "react-bootstrap";


import { MouseEvent, useRef } from 'react';
import  { InteractionItem } from 'chart.js';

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
  
function ForthComingDeliveries() {
  const[d1flag,setD1Flag] = useState('')
  const[d1Other,setD1Other] = useState('')
  const[d1Total,setD1Total] = useState('')
  const[d2flag,setD2Flag] = useState('')
  const[d2Other,setD2Other] = useState('')
  const[d2Total,setD2Total] = useState('')
  const[d3flag,setD3Flag] = useState('')
  const[d3Other,setD3Other] = useState('')
  const[d3Total,setD3Total] = useState('')
  const[d4flag,setD4Flag] = useState('')
  const[d4Other,setD4Other] = useState('')
  const[d4Total,setD4Total] = useState('')
  const[d5flag,setD5Flag] = useState('')
  const[d5Other,setD5Other] = useState('')
  const[d5Total,setD5Total] = useState('')
  const[valflag,setValFlag] = useState('')
  const[valOther,setValOther] = useState('')
  const[valTotal,setValTotal] = useState('')
  const[mDayflag, setMDayFlag]= useState('');
  const[mDayOther, setMDayOther]= useState('');
  const[mDayTotal, setMDayTotal]= useState('');
  const[rakhiflag,setRakhiFlag]= useState('');
  const[rakhiOther,setRakhiOther]= useState('');
  const[rakhiTotal,setRakhiTotal]= useState('');
  const[diwaliTotal,setDiwaliTotal]= useState('');
  const[diwaliFc,setDiwaliFc]= useState('');
  const[diwaliOther,setDiwaliOther]= useState('');
 const router=useRouter();
    useEffect(()=>{
      getDelData();
    },[])
    
    useEffect(()=>{
      if(!cookie.get('adminToken')){
        router.push('/admin-login')
      }
    })
     const options = {
        scales: {
          y: {
            beginAtZero: true,
          },
        },
      };
      
      const labels = ['D1','D2','D3','D4','D5','Valentine Day', 'Mothers Day','Rakhi', 'Diwali'];
    const data = {
        labels,
        datasets: [
          {
            type: 'line' ,
            label: 'Total',
            borderColor: 'rgb(255, 99, 132)',
            borderWidth: 2,
            data:[`${d1Total}`,`${d2Total}`,`${d3Total}`,`${d4Total}`,`${d5Total}`,`${valTotal}`,`${mDayTotal}`,`${rakhiTotal}`, `${diwaliTotal}`],
            fill: false,
          },
          {
            type: 'bar' ,
            label: 'Flagship(Flowers/Cakes)',
            backgroundColor: 'rgb(75, 192, 192)',
            borderColor: 'white',
            data:[`${d1flag}`, `${d2flag}`,`${d3flag}`,`${d4flag}`,`${d5flag}`,`${valflag}`,`${mDayflag}`,`${rakhiflag}`,`${diwaliFc}`],
            borderWidth: 2,
          },
          {
            type: 'bar' ,
            label: 'Others',
            backgroundColor: 'rgb(53, 162, 235)',
            data:[`${d1Other}`,`${d2Other}`, `${d3Other}`, `${d4Other}`,`${d5Other}`, `${valOther}`, `${mDayOther}`, `${rakhiOther}`, `${diwaliOther}`]
            
          },
          
        ],
      };
    const getDelData= async ()=>{
        try{
            axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
            let result=  await axiosInstance.get('/analytics/forthComingDeliveries');
            setD1Flag(result.data.data[0].fcD1)
            setD1Total(result.data.data[0].totalD1)
            setD1Total(result.data.data[0].otherD1)
            setD2Flag(result.data.data[0].fcD2)
            setD2Other(result.data.data[0].otherD2)
            setD2Total(result.data.data[0].totalD2)
            setD3Flag(result.data.data[0].fcD3)
            setD3Other(result.data.data[0].otherD3)
            setD3Total(result.data.data[0].totalD3)
            setD4Flag(result.data.data[0].fcD4)
            setD4Other(result.data.data[0].otherD4)
            setD4Total(result.data.data[0].totalD4)
            setD5Flag(result.data.data[0].fcD5)
            setD5Other(result.data.data[0].otherD5)
            setD5Total(result.data.data[0].totalD5)
            setDiwaliFc(result.data.data[0].fcDiwali)
            setDiwaliOther(result.data.data[0].otherDiwali)
            setDiwaliTotal(result.data.data[0].totalDiwali)
            setRakhiFlag(result.data.data[0].fcRakhi)
            setRakhiOther(result.data.data[0].otherRakhi)
            setRakhiTotal(result.data.data[0].totalRakhi)
            setValFlag(result.data.data[0].fcValentine)
            setValOther(result.data.data[0].otherValentine)
            setValTotal(result.data.data[0].totalValentine)
            setMDayFlag(result.data.data[0].fcMothersDay)
            setMDayOther(result.data.data[0].otherMothersDay)
            setMDayTotal(result.data.data[0].totalMothersDay)

            
        }
       catch(err){

       }
    }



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
   

    <div className="flora-view edit-veiw-order">
   
    <div className="flora-row-common large-bottom-gap">
    <h5 className="bottom-gap bold-text-color">Forthcoming Deliveries</h5>
        <div className="flora-row-common  view-txt-list">
        
    <Chart
      ref={chartRef}
      type='bar'
      onClick={onClick}
      options={options}
      data={data}
    />
      </div>
               
               
               </div>
              
             
            
           </div>
  )
}

export default ForthComingDeliveries




