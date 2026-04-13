import React, { useState } from 'react';
import { useRouter } from 'next/router';
import axiosInstance from "@/axiosConfig";
import cookie from 'js-cookie';
import swal from 'sweetalert';
// import ReactCountryFlag from 'react-country-flag';
export default function Signup() {
  const router = useRouter();
  const[error, setError] = useState('')
  const[dis,setDis] = useState(false);
  const countries = [
   
	{ name: ' Code', code: '(91)', cc: 'In' },
    { name: 'Afghanistan', code: '(93)', cc: 'AF' },
    { name: 'Albania', code: '(355)', cc: 'AL' },
    { name: 'Algeria', code: '(213)', cc: 'DZ' },
    { name: 'American Samoa', code: '(1-684)', cc: 'AS' },
    { name: 'Andorra', code: '(376)', cc: 'AD' },
    { name: 'Angola', code: '(244)', cc: 'AO' },
    { name: 'Anguilla', code: '(1-264)', cc: 'AI' },
    { name: 'Antarctica', code: '(672)', cc: 'AQ' },
    { name: 'Antigua and Barbuda', code: '(1-268)', cc: 'AG' },
    { name: 'Argentina', code: '(54)', cc: 'AR' },
    { name: 'Armenia', code: '(374)', cc: 'AM' },
    { name: 'Aruba', code: '(297)', cc: 'AW' },
    { name: 'Australia', code: '(61)', cc: 'AU' },
    { name: 'Austria', code: '(43)', cc: 'AT' },
    { name: 'Azerbaijan', code: '(994)', cc: 'AZ' },
    { name: 'Bahamas', code: '(1-242)', cc: 'BS' },
    { name: 'Bahrain', code: '(973)', cc: 'BH' },
    { name: 'Bangladesh', code: '(880)', cc: 'BD' },
    { name: 'Barbados', code: '(1-246)', cc: 'BB' },
    { name: 'Belarus', code: '(375)', cc: 'BY' },
    { name: 'Belgium', code: '(32)', cc: 'BE' },
    { name: 'Belize', code: '(501)', cc: 'BZ' },
    { name: 'Benin', code: '(229)', cc: 'BJ' },
    { name: 'Bermuda', code: '(1-441)', cc: 'BM' },
    { name: 'Bhutan', code: '(975)', cc: 'BT' },
    { name: 'Bolivia', code: '(591)', cc: 'BO' },
    { name: 'Bosnia and Herzegovina', code: '(387)', cc: 'BA' },
    { name: 'Botswana', code: '(267)', cc: 'BW' },
    { name: 'Brazil', code: '(55)', cc: 'BR' },
    { name: 'British Indian Ocean Territory', code: '(246)', cc: 'IO' },
    { name: 'British Virgin Islands', code: '(1-284)', cc: 'VG' },
    { name: 'Brunei', code: '(673)', cc: 'BN' },
    { name: 'Bulgaria', code: '(359)', cc: 'BG' },
    { name: 'Burkina Faso', code: '(226)', cc: 'BF' },
    { name: 'Burundi', code: '(257)', cc: 'BI' },
    { name: 'Cambodia', code: '(855)', cc: 'KH' },
    { name: 'Cameroon', code: '(237)', cc: 'CM' },
    { name: 'Canada', code: '(1)', cc: 'CA' },
    { name: 'Cape Verde', code: '(238)', cc: 'CV' },
    { name: 'Cayman Islands', code: '(1-345)', cc: 'KY' },
    { name: 'Central African Republic', code: '(236)', cc: 'CF' },
    { name: 'Chad', code: '(235)', cc: 'TD' },
    { name: 'Chile', code: '(56)', cc: 'CL' },
    { name: 'China', code: '(86)', cc: 'CN' },
    { name: 'Christmas Island', code: '(61)', cc: 'CX' },
    { name: 'Cocos Islands', code: '(61)', cc: 'CC' },
    { name: 'Colombia', code: '(57)', cc: 'CO' },
    { name: 'Comoros', code: '(269)', cc: 'KM' },
    { name: 'Cook Islands', code: '(682)', cc: 'CK' },
    { name: 'Costa Rica', code: '(506)', cc: 'CR' },
    { name: 'Croatia', code: '(385)', cc: 'HR' },
    { name: 'Cuba', code: '(53)', cc: 'CU' },
    { name: 'Curacao', code: '(599)', cc: 'CW' },
    { name: 'Cyprus', code: '(357)', cc: 'CY' },
    { name: 'Czech Republic', code: '(420)', cc: 'CZ' },
    { name: 'Democratic Republic of the Congo', code: '(243)', cc: 'CD' },
    { name: 'Denmark', code: '(45)', cc: 'DK' },
    { name: 'Djibouti', code: '(253)', cc: 'DJ' },
    { name: 'Dominica', code: '(1-767)', cc: 'DM' },
    {
      name: 'Dominican Republic',
      code: '(1-809)',
      cc: 'DO'
    },
    { name: 'East Timor', code: '(670)', cc: 'TL' },
    { name: 'Ecuador', code: '(593)', cc: 'EC' },
    { name: 'Egypt', code: '(20)', cc: 'EG' },
    { name: 'El Salvador', code: '(503)', cc: 'SV' },
    { name: 'Equatorial Guinea', code: '(240)', cc: 'GQ' },
    { name: 'Eritrea', code: '(291)', cc: 'ER' },
    { name: 'Estonia', code: '(372)', cc: 'EE' },
    { name: 'Ethiopia', code: '(251)', cc: 'ET' },
    { name: 'Falkland Islands', code: '(500)', cc: 'FK' },
    { name: 'Faroe Islands', code: '(298)', cc: 'FO' },
    { name: 'Fiji', code: '(679)', cc: 'FJ' },
    { name: 'Finland', code: '(358)', cc: 'FI' },
    { name: 'France', code: '(33)', cc: 'FR' },
    { name: 'French Polynesia', code: '(689)', cc: 'PF' },
    { name: 'Gabon', code: '(241)', cc: 'GA' },
    { name: 'Gambia', code: '(220)', cc: 'GM' },
    { name: 'Georgia', code: '(995)', cc: 'GE' },
    { name: 'Germany', code: '(49)', cc: 'DE' },
    { name: 'Ghana', code: '(233)', cc: 'GH' },
    { name: 'Gibraltar', code: '(350)', cc: 'GI' },
    { name: 'Greece', code: '(30)', cc: 'GR' },
    { name: 'Greenland', code: '(299)', cc: 'GL' },
    { name: 'Grenada', code: '(1-473)', cc: 'GD' },
    { name: 'Guam', code: '(1-671)', cc: 'GU' },
    { name: 'Guatemala', code: '(502)', cc: 'GT' },
    { name: 'Guernsey', code: '(44-1481)', cc: 'GG' },
    { name: 'Guinea', code: '(224)', cc: 'GN' },
    { name: 'Guinea-Bissau', code: '(245)', cc: 'GW' },
    { name: 'Guyana', code: '(592)', cc: 'GY' },
    { name: 'Haiti', code: '(509)', cc: 'HT' },
    { name: 'Honduras', code: '(504)', cc: 'HN' },
    { name: 'Hong Kong', code: '(852)', cc: 'HK' },
    { name: 'Hungary', code: '(36)', cc: 'HU' },
    { name: 'Iceland', code: '(354)', cc: 'IS' },
    { name: 'India', code: '(91)', cc: 'IN' },
    { name: 'Indonesia', code: '(62)', cc: 'ID' },
    { name: 'Iran', code: '(98)', cc: 'IR' },
    { name: 'Iraq', code: '(964)', cc: 'IQ' },
    { name: 'Ireland', code: '(353)', cc: 'IE' },
{ name: 'Isle of Man', code: '(44-1624)', cc: 'IM' },
  { name: 'Israel', code: '(972)', cc: 'IL' },
  { name: 'Italy', code: '(39)', cc: 'IT' },
  { name: 'Ivory Coast', code: '(225)', cc: 'CI' },
  { name: 'Jamaica', code: '(1-876)', cc: 'JM' },
  { name: 'Japan', code: '(81)', cc: 'JP' },
  { name: 'Jersey', code: '(44-1534)', cc: 'JE' },
  { name: 'Jordan', code: '(962)', cc: 'JO' },
  { name: 'Kazakhstan', code: '(7)', cc: 'KZ' },
  { name: 'Kenya', code: '(254)', cc: 'KE' },
  { name: 'Kiribati', code: '(686)', cc: 'KI' },
  { name: 'Kosovo', code: '(383)', cc: 'XK' },
  { name: 'Kuwait', code: '(965)', cc: 'KW' },
  { name: 'Kyrgyzstan', code: '(996)', cc: 'KG' },
  { name: 'Laos', code: '(856)', cc: 'LA' },
  { name: 'Latvia', code: '(371)', cc: 'LV' },
  { name: 'Lebanon', code: '(961)', cc: 'LB' },
  { name: 'Lesotho', code: '(266)', cc: 'LS' },
  { name: 'Liberia', code: '(231)', cc: 'LR' },
  { name: 'Libya', code: '(218)', cc: 'LY' },
  { name: 'Liechtenstein', code: '(423)', cc: 'LI' },
  { name: 'Lithuania', code: '(370)', cc: 'LT' },
  { name: 'Luxembourg', code: '(352)', cc: 'LU' },
  { name: 'Macau', code: '(853)', cc: 'MO' },
  { name: 'Macedonia', code: '(389)', cc: 'MK' },
  { name: 'Madagascar', code: '(261)', cc: 'MG' },
  { name: 'Malawi', code: '(265)', cc: 'MW' },
  { name: 'Malaysia', code: '(60)', cc: 'MY' },
  { name: 'Maldives', code: '(960)', cc: 'MV' },
  { name: 'Mali', code: '(223)', cc: 'ML' },
  { name: 'Malta', code: '(356)', cc: 'MT' },
  { name: 'Marshall Islands', code: '(692)', cc: 'MH' },
  { name: 'Mauritania', code: '(222)', cc: 'MR' },
  { name: 'Mauritius', code: '(230)', cc: 'MU' },
  { name: 'Mayotte', code: '(262)', cc: 'YT' },
  { name: 'Mexico', code: '(52)', cc: 'MX' },
  { name: 'Micronesia', code: '(691)', cc: 'FM' },
  { name: 'Moldova', code: '(373)', cc: 'MD' },
  { name: 'Monaco', code: '(377)', cc: 'MC' },
  { name: 'Mongolia', code: '(976)', cc: 'MN' },
  { name: 'Montenegro', code: '(382)', cc: 'ME' },
  { name: 'Montserrat', code: '(1-664)', cc: 'MS' },
  { name: 'Morocco', code: '(212)', cc: 'MA' },
  { name: 'Mozambique', code: '(258)', cc: 'MZ' },
  { name: 'Myanmar', code: '(95)', cc: 'MM' },
  { name: 'Namibia', code: '(264)', cc: 'NA' },
  { name: 'Nauru', code: '(674)', cc: 'NR' },
  { name: 'Nepal', code: '(977)', cc: 'NP' },
  { name: 'Netherlands', code: '(31)', cc: 'NL' },
  { name: 'Netherlands Antilles', code: '(599)', cc: 'AN' },
  { name: 'New Caledonia', code: '(687)', cc: 'NC' },
  { name: 'New Zealand', code: '(64)', cc: 'NZ' },
  { name: 'Nicaragua', code: '(505)', cc: 'NI' },
  { name: 'Niger', code: '(227)', cc: 'NE' },
  { name: 'Nigeria', code: '(234)', cc: 'NG' },
  { name: 'Niue', code: '(683)', cc: 'NU' },
  { name: 'North Korea', code: '(850)', cc: 'KP' },
  { name: 'Northern Mariana Islands', code: '(1-670)', cc: 'MP' },
  { name: 'Norway', code: '(47)', cc: 'NO' },
  { name: 'Oman', code: '(968)', cc: 'OM' },
  { name: 'Pakistan', code: '(92)', cc: 'PK' },
  { name: 'Palau', code: '(680)', cc: 'PW' },
  { name: 'Palestine', code: '(970)', cc: 'PS' },
  { name: 'Panama', code: '(507)', cc: 'PA' },
  { name: 'Papua New Guinea', code: '(675)', cc: 'PG' },
  { name: 'Paraguay', code: '(595)', cc: 'PY' },
  { name: 'Peru', code: '(51)', cc: 'PE' },
  { name: 'Philippines', code: '(63)', cc: 'PH' },
  { name: 'Pitcairn', code: '(64)', cc: 'PN' },
  { name: 'Poland', code: '(48)', cc: 'PL' },
  { name: 'Portugal', code: '(351)', cc: 'PT' },
  { name: 'Puerto Rico', code: '(1-787)', cc: 'PR' },
  { name: 'Qatar', code: '(974)', cc: 'QA' },
  { name: 'Republic of the Congo', code: '(242)', cc: 'CG' },
  { name: 'Reunion', code: '(262)', cc: 'RE' },
  { name: 'Romania', code: '(40)', cc: 'RO' },
  { name: 'Russia', code: '(7)', cc: 'RU' },
  { name: 'Rwanda', code: '(250)', cc: 'RW' },
  { name: 'Saint Barthelemy', code: '(590)', cc: 'BL' },
  { name: 'Saint Helena', code: '(290)', cc: 'SH' },
  { name: 'Saint Kitts and Nevis', code: '(1-869)', cc: 'KN' },
  { name: 'Saint Lucia', code: '(1-758)', cc: 'LC' },
  { name: 'Saint Martin', code: '(590)', cc: 'MF' },
  { name: 'Saint Pierre and Miquelon', code: '(508)', cc: 'PM' },
  {
    name: 'Saint Vincent and the Grenadines',
    code: '(1-784)',
    cc: 'VC'
  },
  { name: 'Samoa', code: '(685)', cc: 'WS' },
  { name: 'San Marino', code: '(378)', cc: 'SM' },
  { name: 'Sao Tome and Principe', code: '(239)', cc: 'ST' },
  { name: 'Saudi Arabia', code: '(966)', cc: 'SA' },
  { name: 'Senegal', code: '(221)', cc: 'SN' },
  { name: 'Serbia', code: '(381)', cc: 'RS' },
  { name: 'Seychelles', code: '(248)', cc: 'SC' },
  { name: 'Sierra Leone', code: '(232)', cc: 'SL' },
  { name: 'Singapore', code: '(65)', cc: 'SG' },
  { name: 'Sint Maarten', code: '(1-721)', cc: 'SX' },
  { name: 'Slovakia', code: '(421)', cc: 'SK' },
  { name: 'Slovenia', code: '(386)', cc: 'SI' },
  { name: 'Solomon Islands', code: '(677)', cc: 'SB' },
  { name: 'Somalia', code: '(252)', cc: 'SO' },
  { name: 'South Africa', code: '(27)', cc: 'ZA' },
{ name: 'South Korea', code: '(82)', cc: 'KR' },
  { name: 'South Sudan', code: '(211)', cc: 'SS' },
  { name: 'Spain', code: '(34)', cc: 'ES' },
  { name: 'Sri Lanka', code: '(94)', cc: 'LK' },
  { name: 'Sudan', code: '(249)', cc: 'SD' },
  { name: 'Suriname', code: '(597)', cc: 'SR' },
  { name: 'Svalbard and Jan Mayen', code: '(47)', cc: 'SJ' },
  { name: 'Swaziland', code: '(268)', cc: 'SZ' },
  { name: 'Sweden', code: '(46)', cc: 'SE' },
  { name: 'Switzerland', code: '(41)', cc: 'CH' },
  { name: 'Syria', code: '(963)', cc: 'SY' },
  { name: 'Taiwan', code: '(886)', cc: 'TW' },
  { name: 'Tajikistan', code: '(992)', cc: 'TJ' },
  { name: 'Tanzania', code: '(255)', cc: 'TZ' },
  { name: 'Thailand', code: '(66)', cc: 'TH' },
  { name: 'Togo', code: '(228)', cc: 'TG' },
  { name: 'Tokelau', code: '(690)', cc: 'TK' },
  { name: 'Tonga', code: '(676)', cc: 'TO' },
  { name: 'Trinidad and Tobago', code: '(1-868)', cc: 'TT' },
  { name: 'Tunisia', code: '(216)', cc: 'TN' },
  { name: 'Turkey', code: '(90)', cc: 'TR' },
  { name: 'Turkmenistan', code: '(993)', cc: 'TM' },
  { name: 'Turks and Caicos Islands', code: '(1-649)', cc: 'TC' },
  { name: 'Tuvalu', code: '(688)', cc: 'TV' },
  { name: 'U.S. Virgin Islands', code: '(1-340)', cc: 'VI' },
  { name: 'Uganda', code: '(256)', cc: 'UG' },
  { name: 'Ukraine', code: '(380)', cc: 'UA' },
  { name: 'United Arab Emirates', code: '(971)', cc: 'AE' },
  { name: 'United Kingdom', code: '(44)', cc: 'GB' },
  { name: 'United States', code: '(1)', cc: 'US' },
  { name: 'Uruguay', code: '(598)', cc: 'UY' },
  { name: 'Uzbekistan', code: '(998)', cc: 'UZ' },
  { name: 'Vanuatu', code: '(678)', cc: 'VU' },
  { name: 'Vatican', code: '(379)', cc: 'VA' },
  { name: 'Venezuela', code: '(58)', cc: 'VE' },
  { name: 'Vietnam', code: '(84)', cc: 'VN' },
  { name: 'Wallis and Futuna', code: '(681)', cc: 'WF' },
  { name: 'Western Sahara', code: '(212)', cc: 'EH' },
  { name: 'Yemen', code: '(967)', cc: 'YE' },
  { name: 'Zambia', code: '(260)', cc: 'ZM' },
  { name: 'Zimbabwe', code: '(263)', cc: 'ZW' }
  ];
  const [formData, setFormData] = useState({
    email: '',
    contactNumber: '',
    password: '',
    name: '',
	countryCode:''
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
	console.log("key", name, "value", value)
    setFormData({
      ...formData,
      [name]: value,
    });
  };
  const mergeCart = async(mergeStatus, user_id, guest_cart_id)=>{
    let Response = await axiosInstance.post(`/mergeCart`,{mergeStatus, user_id, guest_cart_id})
    cookie.set("cartId", Response.data.data._id)
        // router.push('/account')
        window.location = '/account'

  }
  const handleSubmit = async () => {
    setIsLoading(true);
    // setDis(true)
    try {
      if(formData.email==""|| formData.password==""|| formData.name=="" || formData.contactNumber==""){
        swal({

          text:'Oops!You missed one/more required field(s).'
        })
        return;
      }
      // Validat email format
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(formData.email)) {
        throw new Error('Invalid email address.');
      }
      const contactNumberPattern = /^\d{10}$/;
    if (!contactNumberPattern.test(formData.contactNumber)) {
      throw new Error('Contact number must be 10 digits long.');
    }
	const requestBody = {
		...formData,
    created_at: Date.now(),
    version:'new',
		contactNumber: formData.countryCode + formData.contactNumber
	  };
      const response = await axiosInstance.post('/signup', requestBody);

      if (response.status === 200) {
        swal({
          title: "Sign up successful",
          text: "Welcome to seacatchindia",
          icon: "success",
          timer:2000
        })
        cookie.set("userToken", response.data.token)
        cookie.set("user_id", response.data.Userrr._id)
        cookie.set("userName", formData.name)

        // router.push('/account')
        // window.location = '/account'
        if(cookie.get('cartId')){
          mergeCart(false, response.data.Userrr._id, cookie.get('cartId'))
        } else{
        // router.push('/account')
        cookie.set('cartId', response.data.Userrr.cartID)
        setTimeout(()=>{
         window.location = '/account'
        },1000)

        }
        // Signup successful
        // You can handle the success case here (e.g., redirect to login page)
      } else {
        setError('Sign up failed. Please try again later.');
      }
    } catch (error) {
      console.error('Error:', error);
      setError('An error occurred during sign up.');
      swal({
        title: "Sign Up Failed!",
        // text: error.response.data.data ? error.response.data.data :'Invalid Email or phone number', // Display the specific error message
        text: error?.response?.data?.data ? error?.response?.data?.data : error.message?error.message :'Invalid Email or phone number',
        icon: "warning",
        dangerMode: true,
      });
    } finally {
      setIsLoading(false);
    }
  };
// const handleCountryCode = async (e)=>{
// 	handleInputChange
// }
  return (
    <main className="page-content">
      <div className="flora-form-wrapper">
        <div className="flora-full-container">
          <div className="flora-form">
            {/* {/ <h2>Sign Up</h2> /} */}
            <form className='sign-in-new-box' onSubmit={(e)=>{
              e.preventDefault();
              handleSubmit()
            }}>
            <div className="form-group">
                <label className="product-small-heading">Name*</label>
                <input
                  type="text"
                  className="form-control"
                  required
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                />
              </div>
              <div className="form-group">
                <label className="product-small-heading">Email*</label>
                <input
                  type="text"
                  className="form-control"
                  required
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                />
              </div>
              <div className="form-group country-code-mob-box">
                <label className="product-small-heading">Phone*</label>
				<select name ='countryCode' onChange={handleInputChange}>
      {countries.map((c) => (
        <option key={c.cc} value={c.code}>
          <div>
            {/* <ReactCountryFlag countryCode={c.cc} svg /> */}
            {`${c.name} ${c.code}`}
          </div>
        </option>
      ))}
    </select>
                <input
                  type="text"
                  className="form-control"
                  name="contactNumber"
                  required
				  value={formData.contactNumber }
                  onChange={handleInputChange}
                />
              </div>
              <div className="form-group">
                <label className="product-small-heading">Password*</label>
                <input
                  type="password"
                  className="form-control"
                  name="password"
                  required
                  value={formData.password}
                  onChange={handleInputChange}
                />
              </div>
             
              <div className="form-group">
                <button
                  type="submit"
                  className="flora-bright-button"
                  onClick={handleSubmit}
                  disabled={isLoading}
                >
                  {isLoading ? 'Signing up...' : 'Sign up'}
                </button>
              </div>
              <div className="form-group">
                
                  <a className='flora-blank-button' href="/login">Sign in</a>
                
              </div>
            </form>
             <p className="error-message form-bottom-flora"> By continuing, you agree to our <a href='/terms-and-conditions' target='_blank'>Terms of Use</a> and <a href='/privacy-policy' target='_blank'>Privacy Policy</a>.</p>
          </div>
        </div>
      </div>
    </main>
  );
}
