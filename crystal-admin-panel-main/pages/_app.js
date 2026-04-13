import ModernSidebar from '@/components/modernSidebar'
import NavigationLoader from '@/components/ui/navigation-loader'
import '@/styles/globals.css'
import Head from 'next/head'
import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'

export default function App({ Component, pageProps }) {
  const router = useRouter()
  let [notallowed, setNotallowed] = useState(["/","/orders", "/admin-roles",'/payouts','/serviceable-pincodes','/drivers','/tickets','/profile','/add-vendor', '/vendors', '/add-product','/customers','/categories','/product',"/category","/product/add-product",'/inventory','/inventory/add-inventory','/admin-slides','/coupons','/reports', '/admin-home','/queries','/delivery-settings','/add-order','/reviews', '/serviceble-pincodes', '/carts', '/blog-category','/old-orders','/admin-roles', '/admins','/disclaimer-setting', '/customer-order-email-templates', '/ui-showcase'])

  const showLayout = notallowed.includes(router.pathname) ||
                     router.pathname.includes('/vendor/') ||
                     router.pathname.includes('/customer/') ||
                     router.pathname.includes('/pages') ||
                     router.pathname.includes('/order') ||
                     router.pathname.includes('/assign-order') ||
                     router.pathname.includes('/re-assign-order') ||
                     router.pathname.includes('/blogs') ||
                     router.pathname.includes('/product/edit') ||
                     router.pathname.includes('/gallery') ||
                     router.pathname.includes('/customer-order-email-templates');

  useEffect(() => {
    if (typeof window === 'undefined') return;

    function replaceSwalIcon() {
      try {
        const icon = document.querySelector('.swal-icon.swal-icon--success');
        if (!icon) return;
        // remove any existing children the library injected
        icon.querySelectorAll('*').forEach(n => n.remove());
        // create a simple green SVG tick
        const svgNS = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(svgNS, 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('width', '56');
        svg.setAttribute('height', '56');
        svg.style.display = 'block';
        svg.style.margin = '0 auto';
        const path = document.createElementNS(svgNS, 'path');
        path.setAttribute('d', 'M6 12l4 4 8-8');
        path.setAttribute('fill', 'none');
        path.setAttribute('stroke', 'var(--cafe-success, #22C55E)');
        path.setAttribute('stroke-width', '2.8');
        path.setAttribute('stroke-linecap', 'round');
        path.setAttribute('stroke-linejoin', 'round');
        svg.appendChild(path);
        icon.appendChild(svg);
        // neutralize container visuals
        Object.assign(icon.style, {
          background: 'transparent',
          boxShadow: 'none',
          width: '56px',
          height: '56px',
          position: 'absolute',
          top: '18px',
          left: '50%',
          transform: 'translateX(-50%)',
          padding: '0'
        });
      } catch (e) {
        // ignore
      }
    }

    // Wrap window.swal so every call fixes the icon after modal is shown
    if (window && window.swal && typeof window.swal === 'function') {
      const _orig = window.swal;
      window.swal = function(...args) {
        const res = _orig.apply(this, args);
        // schedule replacement after modal is created
        setTimeout(replaceSwalIcon, 60);
        return res;
      };
    } else {
      // If swal not present yet, poll and wrap when available
      const iv = setInterval(() => {
        if (window && window.swal && typeof window.swal === 'function') {
          clearInterval(iv);
          const _orig = window.swal;
          window.swal = function(...args) {
            const res = _orig.apply(this, args);
            setTimeout(replaceSwalIcon, 60);
            return res;
          };
        }
      }, 250);
    }
  }, []);

  return (
  <>
  <Head>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.2/css/all.min.css" integrity="sha512-z3gLpd7yknf1YoNbCzqRKc4qyor8gaKU1qmn+CShxbuBusANI9QpRohGBreCFkKxLhei6S9CQXFEbbKuqLg0DA==" crossOrigin="anonymous" referrerPolicy="no-referrer" />
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.1/dist/css/bootstrap.min.css" rel="stylesheet" integrity="sha384-4bw+/aepP/YC94hEpVNVgiZdgIC5+VKNBQNGCHeKRQN+PtmoHDEXuppvnDJzQIu9" crossOrigin="anonymous"></link>
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.1/dist/js/bootstrap.bundle.min.js" integrity="sha384-HwwvtgBNo3bZJJLYd8oVXjrBZt8cqVSpeBNS5n7C8IVInixGAoxmnlMuBnhbgrkm" crossOrigin="anonymous"></script>
    <meta name="robots" content="NOINDEX,NOFOLLOW"/>
    <meta name="description" content="Cafe Cheroney Admin Panel"/>
    <meta name="title" content="Cafe Cheroney Admin"/>
    <title>Cafe Cheroney Admin Panel</title>
  </Head>

  <>
    <NavigationLoader />
    {showLayout ? (
      <>
        <ModernSidebar />
        <div className="modern-main-content">
          <Component {...pageProps} />
        </div>
      </>
    ) : (
      <Component {...pageProps} />
    )}
  </>

  <style jsx global>{`
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    .modern-main-content {
      position: fixed;
      top: 65px;
      left: 270px;
      right: 0;
      bottom: 0;
      padding: 1rem;
      background: #F7F3E9;
      overflow-y: auto;
      transition: left 0.3s ease, right 0.3s ease, padding 0.3s ease;
    }

    /* Adjust main content when the topbar indicates sidebar is collapsed */
    .modern-topbar.sidebar-closed ~ .modern-main-content {
      left: 90px;
    }

    .modern-topbar.sidebar-open ~ .modern-main-content {
      left: 270px;
    }

    .modern-main-content > * {
      max-width: 100%;
      margin-top: 0 !important;
    }

    /* Remove ALL default spacing */
    .container, .container-fluid {
      padding: 0 !important;
      margin: 0 !important;
      max-width: 100% !important;
      width: 100% !important;
    }

    /* Tight card spacing */
    .card {
      margin-bottom: 0.75rem !important;
      padding: 0 !important;
    }

    .card-body {
      padding: 0.75rem !important;
    }

    .card-header {
      padding: 0.75rem !important;
    }

    /* Compact rows - NO gaps */
    .row {
      margin: 0 !important;
      gap: 0.75rem;
      display: flex;
      flex-wrap: wrap;
    }

    .row > * {
      padding: 0 !important;
      margin: 0 !important;
    }

    /* Normalize heading spacing to match global tokens */
    h1, h2, h3, h4, h5, h6 {
      margin: 0 0 1rem 0 !important;
      padding: 0 !important;
    }

    /* Compact forms */
    .form-group, .mb-3, .mb-2, .mb-4 {
      margin-bottom: 0.5rem !important;
    }

    /* Compact tables */
    .table {
      margin: 0 !important;
    }

    .table td, .table th {
      padding: 0.4rem 0.6rem !important;
    }

    /* Remove ALL Bootstrap spacing utilities */
    .m-0 { margin: 0 !important; }
    .p-0 { padding: 0 !important; }
    .mt-1, .mt-2, .mt-3, .mt-4, .mt-5 { margin-top: 0.5rem !important; }
    .mb-1, .mb-2, .mb-3, .mb-4, .mb-5 { margin-bottom: 0.5rem !important; }
    .pt-1, .pt-2, .pt-3, .pt-4, .pt-5 { padding-top: 0.5rem !important; }
    .pb-1, .pb-2, .pb-3, .pb-4, .pb-5 { padding-bottom: 0.5rem !important; }

    /* Buttons compact */
    .btn {
      padding: 0.4rem 0.8rem !important;
      margin: 0 0.25rem 0.25rem 0 !important;
    }

    /* Remove section padding */
    section {
      padding: 0 !important;
      margin: 0 0 0.75rem 0 !important;
    }

    /* Compact list */
    ul, ol {
      margin: 0 !important;
      padding-left: 1.5rem !important;
    }

    li {
      margin: 0 !important;
    }

    /* Paragraph spacing */
    p {
      margin: 0 0 0.5rem 0 !important;
    }

    /* Remove breadcrumb spacing */
    .breadcrumb {
      margin: 0 0 0.75rem 0 !important;
      padding: 0 !important;
    }

    /* Tight everything */
    .content-wrapper, .page-content, main {
      padding: 0 !important;
      margin: 0 !important;
    }

    @media (max-width: 1024px) {
      .modern-main-content {
        left: 0;
        padding: 0.75rem;
      }
    }

    body.page-scroll {
      overflow: hidden;
    }
  `}</style>
  </>)
}




//