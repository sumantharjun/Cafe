import cookie from 'js-cookie';
import Link from 'next/link';

import React, { useEffect, useState } from "react"
export default function SideBar() {
    const [toggleClass, setToggleClass] =  React.useState('wait')
    const [activeTab, setActiveTab] = useState('');
    const [roleDisplay, setRoleDisplay]= useState(false)
    useEffect(() => {
      if(localStorage.getItem('sidebar')){
        setToggleClass(JSON.parse((localStorage.getItem('sidebar'))))
        if(JSON.parse((localStorage.getItem('sidebar')))==true){
            document.body.classList.remove('page-scroll')
        }
        else{
            document.body.classList.add('page-scroll')
        }
      }
      else if(window.matchMedia('(max-width: 768px)').matches){
        setToggleClass(false)
        document.body.classList.add('page-scroll')
      } else {
        setToggleClass(true)
        document.body.classList.remove('page-scroll')
      }
    }, []);
     
    const handleTabClick = async(e,tabName) => {
        setActiveTab(tabName);
    };
    const handleRoleDisplayToggle= async ()=>{
        setRoleDisplay(!roleDisplay)
    }

    return (
      <>
      {toggleClass != 'wait' && <>
      <header className={toggleClass ? "main-header" : "main-header open"} >
          <div className="logo-box">
            {toggleClass ? <a href="#"><img src="/images/logo.png" className="desktop-logo" /></a> :
            <a href="/"><img src="/images/logo.png" className="mobile-logo" /></a>}
          </div>
          <div class="header-right-cotent">
            <div className="header-toggle">
                {toggleClass ? <i class="fa-solid fa-bars" onClick={()=>{
                  setToggleClass(!toggleClass)
                  document.body.classList.add('page-scroll')
                  localStorage.setItem("sidebar",!toggleClass)
                }}></i> : <i class="fa-solid fa-xmark" onClick={()=>{
                  setToggleClass(!toggleClass)
                  document.body.classList.remove('page-scroll')
                  localStorage.setItem("sidebar",!toggleClass)
                }}></i>}
                </div>
            <div className="header-custom"></div>
          </div>
         
            <div className='profile-header'>
                <div className='profile-header-name' onClick={handleRoleDisplayToggle}>
                <i class="fa-solid fa-user" ></i>
                <span className='profile-name-text'>Hi, { cookie.get("userName") ? cookie.get("userName") : ""  }</span>
                </div>
                {
                    roleDisplay &&
                    <ul>
                    <li >{cookie.get('userRole')? `Logged in as ${cookie.get('userRole')}`:""}</li>
                    <li><Link href="/admin-login" onClick={() => handleTabClick('admin-logout')}>
                    <i class="fa-solid fa-right-from-bracket" title="Logout" onClick={() => {
                      cookie.remove('permissions');
                      cookie.remove('adminToken');
                      cookie.remove('adminID');
                      cookie.remove('userName');
                      cookie.remove('userRole')
                    }}></i><span>Logout</span>
                  </Link></li>
                    </ul>
                }
            </div>
        </header>
        <aside className="dashboard-navigation" >
            <div className="side-menu">
                <ul>
                  <li className={activeTab === 'home' ? 'sidebar-tab-active' : ''} key='home'>
                    <Link href="/" onClick={(e) => handleTabClick(e,'home')}>
                      <i class="fa-solid fa-house" title="Home"></i> <span>Home</span>
                    </Link>
                  </li>
                  <li className={activeTab == 'home-setting' ? 'sidebar-tab-active' : ''}>
                    <Link href="/admin-home" onClick={(e) => handleTabClick(e,'home-setting')}>
                      <i class="fa-solid fa-gear" title="Home Setting"></i> <span>Home Setting</span>
                    </Link>
                  </li>
                  {/* <li className={activeTab == 'disclaimer-setting' ? 'sidebar-tab-active' : ''}>
                    <Link href="/disclaimer-setting" onClick={(e) => handleTabClick(e,'disclaimer-setting')}>
                      <i class="fa fa-exclamation-circle" title="Disclaimer Setting"></i> <span>Disclaimer Setting</span>
                    </Link>
                  </li> */}
                  <li className={activeTab == 'customers' ? 'sidebar-tab-active' : ''}>
                    <Link href="/customers" onClick={(e) => handleTabClick(e,'customers')}><i class="fas fa-user" title="Customers" ></i><span >Customers</span></Link>
                  </li>
                  <li className={activeTab == 'orders' ? 'sidebar-tab-active' : ''} >
                    <Link href="/orders" onClick={(e) => handleTabClick(e,'orders')}><i class="fas fa-gifts" title="Orders"></i><span>Orders</span></Link>
                  </li>
                  {/* <li className={activeTab == 'old-orders' ? 'sidebar-tab-active' : ''}>
                    <Link href="/old-orders" onClick={(e) => handleTabClick(e,'old-orders')}><i class="fa fa-archive" title="Archive Orders"></i><span>Archive Orders</span></Link>
                  </li> */}
                  <li className={activeTab == 'category' ? 'sidebar-tab-active' : ''}>
                    <a href="/category"  onClick={(e) => handleTabClick(e,'category')}><i class="fa fa-list-alt" title='Category'></i><span>Category</span></a>
                  </li>
                  <li className={activeTab == 'product' ? 'sidebar-tab-active' : ''}>
                    <Link href="/product" onClick={(e) => handleTabClick(e,'product')}><i class="fab fa-product-hunt" aria-hidden="true" title='Products'></i><span>Products</span></Link>
                  </li>
                  {/* <li className={activeTab == 'inventory' ? 'sidebar-tab-active' : ''}>
                    <Link href="/inventory" onClick={(e) => handleTabClick(e,'inventory')}><i class="fa fa-industry" aria-hidden="true" title='Inventory'></i><span>Inventory</span></Link>
                  </li> */}
                  {/* <li className={activeTab == 'carts' ? 'sidebar-tab-active' : ''}>
                    <Link href="/carts" onClick={(e) => handleTabClick(e,'carts')}><i class="fa-solid fa-cart-shopping" aria-hidden="true" title='Abandoned Carts'></i><span>Abandoned Carts</span></Link>
                  </li> */}
                  <li className={activeTab == 'coupons' ? 'sidebar-tab-active' : ''}>
                    <Link href="/coupons" onClick={(e) => handleTabClick(e,'coupons')}><i class="fa fa-window-maximize" title='Coupons'></i><span>Coupons</span></Link>
                  </li>
                  {/* <li className={activeTab == 'reports' ? 'sidebar-tab-active' : ''}>
                    <Link href="/reports" onClick={(e) => handleTabClick(e,'reports')}><i class="fa fa-file-text" title='Reports'></i><span>Reports</span></Link>
                  </li> */}
                  <li className={activeTab == 'vendor' ? 'sidebar-tab-active' : ''}>
                    <Link href="/vendors" onClick={(e) => handleTabClick(e,'vendor')}><i class="fas fa-store" title='Vendors'></i><span>Stores</span></Link>
                  </li>
                  {/* <li className={activeTab == 'payouts' ? 'sidebar-tab-active' : ''}>
                    <Link href="/payouts" onClick={(e) => handleTabClick(e,'payouts')}><i class="fa-solid fa-money-bill" title="Payouts"></i><span>Payouts</span></Link>
                  </li> */}
                  <li className={activeTab == 'drivers' ? 'sidebar-tab-active' : ''}>
                    <Link href="/drivers" onClick={(e) => handleTabClick(e,'drivers')}><i class="fas fa-biking" title="Drivers"></i><span>Delivery Boy</span></Link>
                  </li>
                  {/* <li className={activeTab == 'tickets' ? 'sidebar-tab-active' : ''}>
                    <Link href="/tickets" onClick={(e) => handleTabClick(e,'tickets')}><i class="fas fa-ticket" title="Tickets"></i><span>Tickets</span></Link>
                  </li> */}
                  <li className={activeTab == 'query' ? 'sidebar-tab-active' : ''}>
                    <Link href="/queries" onClick={(e) => handleTabClick(e,'query')}><i class="fa-solid fa-question-circle" title="Queries"></i><span>Queries</span></Link>
                  </li>
                  <li className={activeTab == 'delivery-setting' ? 'sidebar-tab-active' : ''}>
                    <Link href="/delivery-settings" onClick={(e) => handleTabClick(e,'delivery-setting')}><i class="fa fa-cogs" title="Delivery Settings"></i><span>Delivery Settings</span></Link>
                  </li>
                  {/* <li className={activeTab == 'pages' ? 'sidebar-tab-active' : ''}>
                    <Link href="/pages" onClick={(e) => handleTabClick(e,'pages')}><i class="fa fa-file" title="Pages"></i><span>Pages</span></Link>
                  </li>
                  <li className={activeTab == 'reviews' ? 'sidebar-tab-active' : ''}>
                    <Link href="/reviews" onClick={(e) => handleTabClick(e,'reviews')}><i class="fas fa-ticket" title="Reviews"></i><span>Reviews</span></Link>
                  </li> */}
                  <li className={activeTab == 'serviceable-pin' ? 'sidebar-tab-active' : ''}>
                    <Link href="/serviceable-pincodes" onClick={(e) => handleTabClick(e,'serviceable-pin')}><i class="fa-solid fa-location-dot" title="Serviceable Pincodes"></i><span>Serviceable Pincodes</span></Link>
                  </li>
                  {/* <li className={activeTab == 'blog-category' ? 'sidebar-tab-active' : ''}>
                    <Link href="/blog-category" onClick={(e) => handleTabClick(e,'blog-category')}><i class="fa-solid fa-clipboard-list" title="Blog Catagories"></i><span>Blog Categories</span></Link>
                  </li>
                  <li className={activeTab == 'blogs' ? 'sidebar-tab-active' : ''}>
                    <Link href="/blogs" onClick={(e) => handleTabClick(e,'blogs')}><i class="fa fa-rss" title="Blogs"></i><span>Blogs</span></Link>
                  </li>
                  <li className={activeTab == 'gallery' ? 'sidebar-tab-active' : ''}>
                    <Link href="/gallery" onClick={(e) => handleTabClick(e,'gallery')}><i class="fa-solid fa-users" title="Gallery"></i><span>Gallery</span></Link>
                  </li> */}
                  <li className={activeTab == 'admin-roles' ? 'sidebar-tab-active' : ''}>
                    <Link href="/admin-roles" onClick={(e) => handleTabClick(e,'admin-roles')}><i class="fa-solid fa-user-secret" title="Admin Roles"></i><span>Admin Roles</span></Link>
                  </li>
                  <li className={activeTab == 'admins' ? 'sidebar-tab-active' : ''}>
                    <Link href="/admins" onClick={(e) => handleTabClick(e,'admins')}><i class="fa-solid fa-users" title="Admins"></i><span>Admins</span></Link>
                  </li>
                  {/* <li className={activeTab == 'customer-order-email-templates' ? 'sidebar-tab-active' : ''}>
                    <Link href="/customer-order-email-templates" onClick={(e) => handleTabClick(e,'ccustomer-order-email-templates')}><i class="fa fa-envelope" title="Email"></i><span>Email Templates</span></Link>
                  </li> */}
                  <li className={activeTab === 'admin-logout' ? 'active' : ''}>
                    <Link href="/admin-login" onClick={() => handleTabClick('admin-logout')}>
                      <i class="fa-solid fa-right-from-bracket" title="Logout" onClick={() => {
                        cookie.remove('permissions');
                        cookie.remove('adminToken');
                        cookie.remove('adminID');
                        cookie.remove('userName');
                        cookie.remove('userRole')
                      }}></i><span>Logout</span>
                    </Link>
                  </li>
                </ul>
            </div>
        </aside>
        </> }
      </>
    )
  }
