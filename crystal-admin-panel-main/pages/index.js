import React, { useEffect, useState } from 'react'
import cookie from 'js-cookie';
import TicketAnalytics from '../components/ticketsAnalytics';
import ComplaintsAnalytics from '../components/complaintsAnalytics';
import RevenueAnalytics from '../components/revenueAnalytics.tsx';
import AverageRevenuePerUnit from '../components/averagerevenuePerUnit';

import Orders from '../components/orders.tsx';
import ForthComingDeliveries from '@/components/ForthComingDeliveries.tsx';
import BalanceInventory from '@/components/balanceInventory';
import TopRevenueEarner from '../components/topRevenueEarner';
import LeastRevenueEarner from '../components/leastRevenueEarners';
import VendorPaymentPaid from '../components/vendorPaymentsPaid';
import VendorPaymentsUnpaid from '@/components/vendorPaymentsUnpaid';
import Customer from '../components/customers.tsx';
import NewlyAddedCustomers from '../components/newlyAddedCustomers'
import InactiveUser from '@/components/inActiveUser';
import { useRouter } from 'next/router';
export default function index() {

  const [ActiveTab, setActiveTab]= useState("revenue")
  const[permissions, setPermissions] = useState('');
  const router= useRouter()
  useEffect(()=>{
    if(cookie.get('permissions')){

      let per=cookie.get('permissions');
      setPermissions(JSON.parse(per))
      if(!JSON.parse(per).includes('viewHomeDashboard')){
        router.push('/')
      }
    }
    else{
      router.push('/admin-login')
    }
   
   },[])
  return (
    <div className="page-content" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
      <div className="analytics-dashboard-placeholder" style={{ textAlign: 'center' }}>
        <h1>Analytics Dashboard</h1>
        <p>Coming Soon...</p>
      </div>
    </div>
  )
}
