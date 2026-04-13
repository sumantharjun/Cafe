import { useEffect, useState } from "react"
import axiosInstance from "@/axiosConfig";
import cookie from 'js-cookie';
import swal from "sweetalert";
import { useRouter } from "next/router";


export default function Drivers(props) {
  const[startDate, setStartDate]=useState('')
  const[endDate, setEndDate]=useState('')
  const[ReportType, setReportType]=useState('')
  const[reportName, setReportName]=useState('')
  const[userRole, setUserRole]= useState('')
  const[permissions, setPermissions] = useState('');
  // const[allReportType, setallReportType]=useState(["masterOrderReportDownloadCSV", "paymentFailedOrderReportDownloadCSV","cartLeftReportDownloadCSV","discountOrderReportDownloadCSV","zeroValueOrderReportDownloadCSV"])
//   const [allReportType, setallReportType]= useState([{
//     label:'Master Orders Report',
//     value:'masterOrderReportDownloadCSV'
//   },
//   {
//     label:'Failed Payment Orders Report',
//     value:'paymentFailedOrderReportDownloadCSV'
//   },
//   {
//     label:'Abandoned Carts Report',
//     value:'cartLeftReportDownloadCSV'
//   },
//   {
//     label:'Discounted Orders Report',
//     value:'discountOrderReportDownloadCSV'
//   },
//   {
//     label:'Zero Value Orders Report',
//     value:'zeroValueOrderReportDownloadCSV'
//   }


// ])
const[allReportType, setallReportType] = useState([])
const router=useRouter()
useEffect(()=>{
  if(cookie.get('permissions')){

  
  let per=cookie.get('permissions');
  setPermissions(JSON.parse(per))
 
   
 let tempArr=[];
   if((JSON.parse(per).includes('downloadMasterOrdersReport'))){
    // console.log("1")
    tempArr=[...tempArr,{label:"Master Orders Report",value: "masterOrderReportDownloadCSV"}]

    }
   
    
    if((JSON.parse(per).includes('downloadFailedPaymentOrdersReport'))){
      // console.log("2")
      tempArr=[...tempArr,{label:"Failed Payment Orders Report",value: "paymentFailedOrderReportDownloadCSV"}]
    }
    if((JSON.parse(per).includes('downloadDiscountedOrdersReport'))){
      // console.log("3")
      tempArr=[...tempArr,{label:"Discounted Orders Report",value: "discountOrderReportDownloadCSV"}]

 
    }
    if((JSON.parse(per).includes('downloadAbandonedCartsReport'))){
      // console.log("4")
      tempArr=[...tempArr,{label:"Abandoned Carts Report",value: "cartLeftReportDownloadCSV"}]

  
     }
    if((JSON.parse(per).includes('downloadZeroValueOrdersReport'))){
      // console.log("5")
      tempArr=[...tempArr,{label:"Zero Value Orders Report",value: "zeroValueOrderReportDownloadCSV"}]


    }
    setallReportType(tempArr)
   
  } else{
    // router.push('/404')
  }
},[])
useEffect(()=>{
  if(cookie.get('userRole')=='super admin'){
    setUserRole('superAdmin')
  }
})
useEffect(()=>{
  // console.log("6666",new Date(new Date().setMonth(new Date().getMonth() - 2)))
})
  const callApi = async () => {
    let report;
    if (!ReportType) {
      swal("Please select report type");
      return;
    }
  if(ReportType=='masterOrderReportDownloadCSV'){
    report='MOR'
  }
  else if(ReportType=='paymentFailedOrderReportDownloadCSV'){
    report='FPOR'
  }
  else if(ReportType=='discountOrderReportDownloadCSV'){
 report='DOR'
  }
  else if(ReportType=='cartLeftReportDownloadCSV'){
    report='ACR'
     }
     else if(ReportType=='zeroValueOrderReportDownloadCSV'){
      report='ZVOR'
       }

    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
    try {
     
      const response = await axiosInstance.post(`/${ReportType}`,{startDate:startDate, endDate:endDate});
      if (response && response.data) {
        
console.log("3333", response.data)
        let sd=startDate.split('-').reverse().join('').replace(/,/g, '');;
        let ed;
        if( endDate){
ed= endDate.split('-').reverse().join().replace(/,/g, '');
        }else if(!endDate){
         
var date = new Date();

// Get the year, month, and day from the date object
var year = date.getFullYear();
var month = ('0' + (date.getMonth() + 1)).slice(-2); // Adding 1 to month because it's zero-based
var day = ('0' + date.getDate()).slice(-2);

// Construct the formatted date string
var formattedDate = year + '-' + month + '-' + day;

console.log(formattedDate); // Output: "2024-02-16" (for today's date)

          // console.log("&&&&",formattedDate);
          ed= formattedDate.split('-').reverse().join().replace(/,/g, '');
        }
        
      
        const blob = new Blob([response.data], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = report+`${sd}-${ed}.csv`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        swal({
          title: "Report downloaded, successfully",
          text: "Check the downloads folder",
          icon: "success",
          timer:3000
        })
      } else {
        swal("No CSV data found in the response");
      }
    } catch (error) {
      console.error('Error downloading file:', error);
     
      swal({
        title: "Error downloading file",
        text: error.message, // Display the specific error message
        icon: "warning",
        dangerMode: true,
        timer:3000
      });
    }
  };
  
  useEffect(()=>{
    if(!cookie.get('adminToken')){
      router.push('/admin-login')
    }

  },[])





  return (
    <>
        <div className="page-content">
        <div className="common-table-wrap">
          <div className="header-row flora-row-common">
            <div className="heading-left-content">
              <h1>Reports</h1>
            </div>
          </div>
            <div className="table-filter">
              <form className="filter-data-box">
              <div className="form-group">
                <select onChange={(e)=>{
                  setReportType(e.target.value)
                }}>
                  <option value={null}>Select Report Type</option>
                  {allReportType.map((cc)=>{
                    return (
                        <option value={cc.value}>{cc.label}</option>
                    )
                  })}
                 
                </select>
              </div>
              <label>Start Date</label>
              {userRole=='superAdmin' ?
            <div className="form-group"><input type="date" placeholder="Start Date"  onChange={(e)=>{
              setStartDate(e.target.value)
            }}/></div>
            :
            <div className="form-group"><input
            type="date"
            placeholder="Start Date"
            min={new Date(new Date().setMonth(new Date().getMonth() - 2)).toISOString().split('T')[0]}
            max={new Date().toISOString().split('T')[0]}
            value={startDate}
            onChange={(e) => {
              setStartDate(e.target.value);
            }}
          /></div> 
            }
              
              <label>End Date</label>
              {
                userRole=='superAdmin' ?

                <div className="form-group"><input type="date" placeholder="End Date" onChange={(e)=>{
                   setEndDate(e.target.value)
                }}/></div>
                :
                <div className="form-group"><input type="date"  min={new Date(new Date().setMonth(new Date().getMonth() - 2)).toISOString().split('T')[0]}
                max={new Date().toISOString().split('T')[0]} placeholder="End Date" onChange={(e)=>{
                  setEndDate(e.target.value)
               }}/></div>
              }
              <div className="form-group"><button type="button" style={{width:'125px'}} onClick={()=>callApi()}>Download</button></div>
              </form>
            </div>
            <div className="table-data">
              </div>
            </div>
          </div>
          <footer></footer>
   </>
  )
} 