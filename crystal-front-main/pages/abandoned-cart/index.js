import { useEffect, useState } from "react"
import cookie from 'js-cookie';
import axiosInstance from "@/axiosConfig";
import swal from "sweetalert";
import { useRouter } from "next/router";
import ApiBaseUrl from "../../config";
import { convertCurrency, convertCurrency2 } from "../../currencyConverter";
import ReactLoading from 'react-loading';
import { Button, Form, Modal } from 'react-bootstrap';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import moment from 'moment';
import Head from "next/head";
import axios from "axios";
import { PayPalScriptProvider } from '@paypal/react-paypal-js';
import { trackBeginCheckout, trackPurchase, trackRemoveFromCart } from "../../gaevents";
import CryptoJS, { enc } from 'crypto-js';
// import { Address } from "@/address";
// import Razorpay from 'razorpay';
const secretKey ='w3$Z8fGk#1Jd9@2kL6mPzAqTp3VxC4Bn'
const Countries = [
    'Afghanistan',
    'Albania',
    'Algeria',
    'Andorra',
    'Angola',
    'Antigua & Deps',
    'Argentina',
    'Armenia',
    'Australia',
    'Austria',
    'Azerbaijan',
    'Bahamas',
    'Bahrain',
    'Bangladesh',
    'Barbados',
    'Belarus',
    'Belgium',
    'Belize',
    'Benin',
    'Bhutan',
    'Bolivia',
    'Bosnia Herzegovina',
    'Botswana',
    'Brazil',
    'Brunei',
    'Bulgaria',
    'Burkina',
    'Burundi',
    'Cambodia',
    'Cameroon',
    'Canada',
    'Cape Verde',
    'Central African Rep',
    'Chad',
    'Chile',
    'China',
    'Colombia',
    'Comoros',
    'Congo',
    'Congo {Democratic Rep}',
    'Costa Rica',
    'Croatia',
    'Cuba',
    'Cyprus',
    'Czech Republic',
    'Denmark',
    'Djibouti',
    'Dominica',
    'Dominican Republic',
    'East Timor',
    'Ecuador',
    'Egypt',
    'El Salvador',
    'Equatorial Guinea',
    'Eritrea',
    'Estonia',
    'Ethiopia',
    'Fiji',
    'Finland',
    'France',
    'Gabon',
    'Gambia',
    'Georgia',
    'Germany',
    'Ghana',
    'Greece',
    'Grenada',
    'Guatemala',
    'Guinea',
    'Guinea-Bissau',
    'Guyana',
    'Haiti',
    'Honduras',
    'Hungary',
    'Iceland',
    'India',
    'Indonesia',
    'Iran',
    'Iraq',
    'Ireland {Republic}',
    'Israel',
    'Italy',
    'Ivory Coast',
    'Jamaica',
    'Japan',
    'Jordan',
    'Kazakhstan',
    'Kenya',
    'Kiribati',
    'Korea North',
    'Korea South',
    'Kosovo',
    'Kuwait',
    'Kyrgyzstan',
    'Laos',
    'Latvia',
    'Lebanon',
    'Lesotho',
    'Liberia',
    'Libya',
    'Liechtenstein',
    'Lithuania',
    'Luxembourg',
    'Macedonia',
    'Madagascar',
    'Malawi',
    'Malaysia',
    'Maldives',
    'Mali',
    'Malta',
    'Marshall Islands',
    'Mauritania',
    'Mauritius',
    'Mexico',
    'Micronesia',
    'Moldova',
    'Monaco',
    'Mongolia',
    'Montenegro',
    'Morocco',
    'Mozambique',
    'Myanmar, {Burma}',
    'Namibia',
    'Nauru',
    'Nepal',
    'Netherlands',
    'New Zealand',
    'Nicaragua',
    'Niger',
    'Nigeria',
    'Norway',
    'Oman',
    'Pakistan',
    'Palau',
    'Panama',
    'Papua New Guinea',
    'Paraguay',
    'Peru',
    'Philippines',
    'Poland',
    'Portugal',
    'Qatar',
    'Romania',
    'Russian Federation',
    'Rwanda',
    'St Kitts & Nevis',
    'St Lucia',
    'Saint Vincent & the Grenadines',
    'Samoa',
    'San Marino',
    'Sao Tome & Principe',
    'Saudi Arabia',
    'Senegal',
    'Serbia',
    'Seychelles',
    'Sierra Leone',
    'Singapore',
    'Slovakia',
    'Slovenia',
    'Solomon Islands',
    'Somalia',
    'South Africa',
    'South Sudan',
    'Spain',
    'Sri Lanka',
    'Sudan',
    'Suriname',
    'Swaziland',
    'Sweden',
    'Switzerland',
    'Syria',
    'Taiwan',
    'Tajikistan',
    'Tanzania',
    'Thailand',
    'Togo',
    'Tonga',
    'Trinidad & Tobago',
    'Tunisia',
    'Turkey',
    'Turkmenistan',
    'Tuvalu',
    'Uganda',
    'Ukraine',
    'United Arab Emirates',
    'United Kingdom',
    'United States',
    'Uruguay',
    'Uzbekistan',
    'Vanuatu',
    'Vatican City',
    'Venezuela',
    'Vietnam',
    'Yemen',
    'Zambia',
    'Zimbabwe',
  ];
  
function Checkout() {
    const router = useRouter()
    const [loading , setloading] = useState(true)
    const [Settings , setSettings] = useState('')
    const [Errors , setErrors] = useState({})
    const [cartData , setCartData] = useState("")
    let [IsUserLoggedIn, setIsUserLoggedIn] = useState(false)
    let [LoginModal, setLoginModal] = useState(false)
    let [currency, setCurrency] = useState("")
    let [UserData, setUserData] = useState({})
    const [errorsss , seterrorsss] = useState([])
    const [blockedDates , setblockedDates] = useState([])
const[containsCourierItem, setContainsCourierItem]= useState([])
const [onlyCourierItemInCart, setonlyCourierItemInCart]=useState(false)
    let [ShippingAddress, setShippingAddress] = useState([])
    let [loginformData, setloginformData] = useState({email:"", password:"", isLoading:false, error:""})
    const [showAddAddress, setShowAddAddress]= useState(false);
    const [userIP , setuserIP] = useState('')
    const [userCountry , setuserCountry] = useState('')

    const [indianStates, setIndianStates] = useState([
        "Andhra Pradesh",
        "Arunachal Pradesh",
        "Assam",
        "Bihar",
        "Chhattisgarh",
        "Goa",
        "Gujarat",
        "Haryana",
        "Himachal Pradesh",
        "Jammu & Kashmir",
        "Jharkhand",
        "Karnataka",
        "Kerala",
        "Madhya Pradesh",
        "Maharashtra",
        "Manipur",
        "Meghalaya",
        "Mizoram",
        "Nagaland",
        "Odisha",
        "Punjab",
        "Rajasthan",
        "Sikkim",
        "Tamil Nadu",
        "Telangana",
        "Tripura",
        "Uttar Pradesh",
        "Uttarakhand",
        "West Bengal",
        "Andaman and Nicobar Islands",
        "Chandigarh",
        "Dadra and Nagar Haveli",
        "Daman and Diu",
        "Lakshadweep",
        "Delhi",
        "Puducherry"
      ]);
      const [addressObj, setAddressObj]= useState({
        name:"",
        telephone:"",
        houseNo:"",
        street :"",
        city:"",
        district:"",
        state:"",
        pincode:"",
        locality:"",
        country:"India"
       });

    const[addLoading, setAddLoading]=useState(false);
    const[IsCake, setIsCake]=useState(false);
    const[ProductCatIds, setProductCatIds]=useState([]);
  const [cCode, setCCode]= useState('')
  const [mobileNumberWithCC, setMobileNumberWithCC]= useState('')
const[ ccLength, setCCLength] = useState('')
const [mobilewithoutCC, setMobileWithoutCC]= useState('')
    let [Coupon, setCoupon] = useState("")
    let [AppliedCoupon, setAppliedCoupon] = useState("")
    let [isTodaySelected, setisTodaySelected] = useState("")
    let [isTomarrowSelected, setisTomarrowSelected] = useState("")
    let [formattedTime, setformattedTime] = useState(0)
    let [IndianDateAndTime, setIndianDateAndTime] = useState("")
    let [PlaceOrderLoading, setPlaceOrderLoading] = useState(false)
    let [PayLinks, setPayLinks] = useState('')
    let [HideDeliveryDate, setHideDeliveryDate] = useState(false)
    const countryCodes = [
        { name: 'Country Code', code: '', cc: ' ' },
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
    
    //   useEffect(() => {
    //     const script = document.createElement('script');
    //     script.async = true;
    //     script.src = 'https://embed.tawk.to/5c2725ce82491369ba9fd7b6/default';
    //     script.charset = 'UTF-8';
    //     script.setAttribute('crossorigin', '*');
    //     document.head.appendChild(script);
    
    //       window.dataLayer = window.dataLayer || [];
    //       function gtag() {
    //         window.dataLayer.push(arguments);
    //       }
    //       gtag('js', new Date());
    //       gtag('config', 'G-LK4JLESVFV');
          
    //     return () => {
    //       document.head.removeChild(script);
    //     };
    //   }, []);

      const encryptData = (data) => {
        // console.log("87878",CryptoJS.AES.encrypt(JSON.stringify(data), secretKey).toString() )
        return CryptoJS.AES.encrypt(JSON.stringify(data), secretKey).toString();
    };

    const decryptData = (encryptedData) => {
        const bytes = CryptoJS.AES.decrypt(encryptedData, secretKey);
        return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
    };

    const getCart = async(cartId)=>{
        try{

        
        let Response = await axiosInstance.get(`/getCart/${cartId}`)
        setloading(false)
        
        if(Response.status = 200){
            setCartData(Response.data.data)
            getSettings(Response.data.data)
            trackBeginCheckout(1, Response.data.data.CartDetail)
            let prr =[]
            if(Response.data.data.CartDetail?.length > 0){
                for( let p of Response.data.data.CartDetail){
                    prr = [...prr, ...(p.product_categories)]
                }
            }
            setProductCatIds(prr)
            setAppliedCoupon(Response.data.data.applied_coupons ? Response.data.data.applied_coupons : "")
            if(Response.data.data.CartDetail?.length == 0){
                swal("Your Cart is Empty, please add items to continue")
                setTimeout(()=>{
                    window.location = '/'
                },3000)
            }
            if(cookie.get('userToken')){
                setIsUserLoggedIn(true)
                  getUser(Response.data.data)
              } else{
                setShippingAddress(Response.data.data.shipping_address ? [Response.data.data.shipping_address] : [])
              }
        }
        
    }catch(err){
        if(err.response.data.message=='cart not exist!'){
            cookie.remove('cartId')
            window.location='/';
        }
    }
    }
    useEffect(()=>{
        if(Settings && ProductCatIds.length > 0){
            setIsCake(Settings.cakeMessageIds.some(element => ProductCatIds.includes(element)))

        }
    },[Settings, ProductCatIds])
    const getSettings = async(carrrtData)=>{
        let Response = await axiosInstance.get(`/admin/pincodeSetting/one`)
        // console.log("66666666666", Response.data.data)
        setSettings(Response.data.data)
        // console.log(carrrtData.CartDetail,"ppppppppppppppppppppppp")
        setDeliveryForCourierItems(carrrtData.CartDetail, Response.data.data.currentDate)
        let tempp = new Date(new Date(Response.data.data.currentDate).toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }))
        // tempp.setHours(tempp.getHours() + 5);
        // tempp.setMinutes(tempp.getMinutes() + 30);
        setIndianDateAndTime(tempp)
        const blockedDatess = [];
        // let todaydate = IndianDateAndTime;
        // let indianTime = new Date(todaydate.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }));
        // let hours = indianTime.getHours() > 10 ? indianTime.getHours() : `0${indianTime.getHours()}`;
        // let minutes =  indianTime.getMinutes() > 10 ? indianTime.getMinutes() : `0${indianTime.getMinutes()}`;
        // let currentIndianTime = `${hours}:${minutes}`;
        var hours = tempp.getHours(); 
        var minutes = tempp.getMinutes(); 
        var seconds = tempp.getSeconds();
        let todaydate = tempp;
        // let options = { timeZone: "Asia/Kolkata", hour12: false, hour: "2-digit", minute: "2-digit" };
        // let currentIndianTime = new Intl.DateTimeFormat('en-IN', options).format(tempp);

        let currentIndianTime = hours + ':' + minutes
        
        let currentDate = new Date(`2023-10-30T${currentIndianTime}:00`);
        if(Response.data.data.sameDayCutOffTime){
            let sameDayCutOffTime = new Date(`2023-10-30T${Response.data.data.sameDayCutOffTime}:00`);
            if(sameDayCutOffTime < currentDate){
                blockedDatess.push(todaydate)
            }
        }
        if(Response.data.data.nextDayCutOffTime){
            let nextDayCutOffTime = new Date(`2023-10-30T${Response.data.data.nextDayCutOffTime}:00`);
            if(nextDayCutOffTime < currentDate){
                blockedDatess.push(todaydate.getTime() + 24 * 60 * 60 * 1000)
            }
        }
        setblockedDates(blockedDatess)
        if(carrrtData?.DeliveryDate){
            let date = new Date(carrrtData?.DeliveryDate)
            let todayDate = tempp
            let todayDate1 = tempp
            // date.setHours(date.getHours() + 5, date.getMinutes() + 30);
            let tomarrowDate = new Date(todayDate1.setDate(todayDate1.getDate() + 1));
            setisTodaySelected(areDatesEqualWithoutTime(date, todayDate))
            setisTomarrowSelected(areDatesEqualWithoutTime(date, tomarrowDate))
            let options = { timeZone: "Asia/Kolkata", hour12: false, hour: "2-digit", minute: "2-digit" };
            let indianTime = new Intl.DateTimeFormat('en-IN', options).format(todayDate);
            setformattedTime(Number(currentIndianTime.replace(":","")))
        }
       
      
    }
    const getUser = async(cart)=>{
        axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('userToken')}`;
        let Response = await axiosInstance.get(`/usersGetOne`)
        setUserData(Response.data.data[0])
        getUserAddress()
        if(cart && Response.data.data[0].billing_address && Response.data.data[0].billing_address._id != cart.billing_address?._id){
            let obj = {
                cartDetail:cart.CartDetail,
                 cartId:router.query.cartId,
                 pincode:cookie.get("pinCode"),
                 billing_address:Response.data.data[0].billing_address._id
                }

                // Encrypt the payload before sending it
         const encryptedObj = encryptData(obj);

         const Response2 = await axiosInstance.post('/updateCart', { data: encryptedObj });
         const decryptedData = decryptData(Response2.data.data);
         setCartData(decryptedData);
        
        }
    }
    const removeItemFromCart = async (indexToRemove, prodd) => {
        trackRemoveFromCart(prodd);  // Optional tracking function
        
        const obj = {
            cartDetail: cartData?.CartDetail.filter((element, index) => index !== indexToRemove),
            cartId: router.query.cartId,
            pincode: cookie.get("pinCode")
        };
    
        // Encrypt the data before sending
        const encryptedObj = encryptData(obj);
    
        try {
            const Response = await axiosInstance.post('/updateCart', { data: encryptedObj });
            seterrorsss(Response.data.allErrors);
            
            const decryptedData = decryptData(Response.data.data);
            if (decryptedData?.CartDetail?.length === 0) {
                window.location = "/";
            }
            setCartData(decryptedData);
            setDeliveryForCourierItems(decryptedData.CartDetail, Settings.currentDate);
        } catch (error) {
            handleErrors(error);
        }
    };
    const increaseQunatity = async (prod) => {
        const obj = {
            cartDetail: cartData?.CartDetail.map((cur) => {
                if (cur.product_id === prod.product_id && cur.variant_name === prod.variant_name) {
                    return { ...cur, qty: cur.qty + 1 };
                } else {
                    return cur;
                }
            }),
            cartId: router.query.cartId,
            pincode: cookie.get("pinCode")
        };
    
        const encryptedObj = encryptData(obj);
    
        try {
            const Response = await axiosInstance.post('/updateCart', { data: encryptedObj });
            const decryptedData = decryptData(Response.data.data);
            setCartData(decryptedData);
            
            seterrorsss(Response.data.allErrors);
        } catch (error) {
            handleErrors(error);
        }
    };
    
    // decreaseQuantity with encrypted payload
    const decreaseQunatity = async (prod) => {
        const obj = {
            cartDetail: cartData?.CartDetail.map((cur) => {
                if (cur.product_id === prod.product_id && cur.variant_name === prod.variant_name) {
                    return { ...cur, qty: cur.qty - 1 };
                } else {
                    return cur;
                }
            }),
            cartId: router.query.cartId,
            pincode: cookie.get("pinCode")
        };
    
        const encryptedObj = encryptData(obj);
    
        try {
            const Response = await axiosInstance.post('/updateCart', { data: encryptedObj });
            const decryptedData = decryptData(Response.data.data);
            setCartData(decryptedData);
            // setCartData(Response.data.data);
            seterrorsss(Response.data.allErrors);
        } catch (error) {
            handleErrors(error);
        }
    };
    
    // Error handling helper function
    const handleErrors = (error) => {
        if (Array.isArray(error.response?.data?.data)) {
            seterrorsss(error.response.data.data);
        } else {
            seterrorsss(['Something went wrong']);
        }
    };
   
    const getUserAddress = async()=>{
        axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('userToken')}`;
        let Response = await axiosInstance.get(`/getUserAddress`)
        setShippingAddress(Response.data.data.filter((add)=>add?.type == "shipping"))
        if(Response.data.data.filter((add)=>add?.type == "shipping" && add.pincode == cartData.pincode)?.length > 0){
            handleShippingCahnge(Response.data.data.filter((add)=>add?.type == "shipping")[0])
        }
    }
    const addNewAddress = async (type) =>{
        setShowAddAddress(false)
        try{
        setAddLoading(true);
      let response = await axiosInstance.post("/addUserAddress", { ...addressObj,type:type ,user_id : cartData.user_id ? cartData.user_id: cookie.get('user_id') });
        setAddLoading(false);
        if (response.status === 201) {
            if(type == 'shipping'){
                if(!cartData.billing_address){
                    // addNewAddress("billing")  
                }
                if(IsUserLoggedIn){
                    getUserAddress()
                } else{
                    setShippingAddress([response.data.data])
                    handleShippingCahnge(response.data.data)
                }
            } else if(type == 'billing'){
                if(IsUserLoggedIn){
                    let obj = {
                        cartDetail:cartData.CartDetail,
                         cartId:router.query.cartId,
                         pincode:cookie.get("pinCode"),
                         applied_coupons:AppliedCoupon,
                         billing_address:response.data.data._id
                        }
                        let encryptedObj = encryptData(obj)
                        const Response = await axiosInstance.post('/updateCart',{data:encryptedObj})
                        const decryptedData = decryptData(Response.data.data);
                        setCartData(decryptedData);
                 axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('userToken')}`;
                 const Response2 = await axiosInstance.post('/userUpdate',obj)
                } else{
                    let obj = {
                        cartDetail:cartData.CartDetail,
                         cartId:router.query.cartId,
                         pincode:cookie.get("pinCode"),
                         applied_coupons:AppliedCoupon,
                         billing_address:response.data.data._id
                        }
                        let encryptedObj = encryptData(obj)
                        const Response = await axiosInstance.post('/updateCart',{data:encryptedObj})
                        const decryptedData = decryptData(Response.data.data);
                        setCartData(decryptedData);
                }
            }
        }
        setAddressObj({
            name:"",
            telephone:"",
            houseNo:"",
            street :"",
            city:"",
            district:"",
            state:"",
            pincode:"",
            locality:""
           })
        }
        catch(err){
            // console.log(err);
        }
    }
    const editAddress = async()=>{
        setAddLoading(true);
        setShowAddAddress(false)
        if(addressObj.type == 'shipping'){
        let response = await axiosInstance.post("/updateUserAddress", { ...addressObj, Id:addressObj._id});
        setAddLoading(false);
        if(response.status == 200){
          let arr = ShippingAddress.map((cc)=>{
            if(cc._id != addressObj._id){
                return cc
            } else{
                return addressObj
            }
          }) 
          setShippingAddress(arr)
        } else {
          swal('Something went wrong please connect support')
        }
        } else{
            let response = await axiosInstance.post("/updateUserAddress", { ...addressObj, Id:addressObj._id});
            setAddLoading(false);
            if(response.status == 200){
                setCartData({...cartData, billing_address:addressObj})
              } else {
                swal('Something went wrong please connect support')
              }
        }
        setAddressObj({
            name:"",
            telephone:"",
            houseNo:"",
            street :"",
            city:"",
            district:"",
            state:"",
            pincode:"",
            locality:""
           })
           
    }
   const getCheckoutData  = async()=>{
    // if(router.query.cartId){
        let [cardRes, seetingRes] = await Promise.all([
            getCart(router.query.cartId),
            // getSettings()
        ])
       
    // } else {
    //     swal("Your Cart is empty, please add items to continue")
    //             setTimeout(()=>{
    //                 window.location = '/'
    //             },3000)
    // }
}
const applyCoupon = async()=>{
    try {
        
        if(!Coupon.trim()){
            swal("Please enter coupon code to continue")
            return
        }
        let obj = {
            cartDetail:cartData.CartDetail,
             cartId:router.query.cartId,
             pincode:cookie.get("pinCode"),
             applied_coupons:Coupon
            }
            const encryptedObj = encryptData(obj);
            const Response = await axiosInstance.post('/updateCart',{ data: encryptedObj })
            const decryptedData = decryptData(Response.data.data);
            setCartData(decryptedData);
            // setCartData(Response.data.data)
            setAppliedCoupon(decryptedData.applied_coupons ? decryptedData.applied_coupons : "")
    if(Response?.data?.couponError){
        
       swal('Invalid Coupon Code')
    }
    else{

        swal("Coupon Applied")
        // getCheckoutData()
    }
    } catch (error) {
       
        swal(error.response.data.data? error.response.data.data :"Invalid Coupon code")
        
    }
}
const removeCoupan = async()=>{
const Response = await axiosInstance.get(`/removeCouponFromCart/${router.query.cartId}`)
setCartData({...Response.data.data, billing_address:cartData.billing_address, shipping_address:cartData.shipping_address})
setAppliedCoupon("")
setCoupon("")
}
const getPincodeInfo = async(pin)=>{
    const Response = await axiosInstance.post(`/zipinfo`,{pincode:pin})
    if(Response.status == 200 && Response.data.data.PostOffice?.length > 0){
        let pininfo = Response.data.data.PostOffice[0]
            setAddressObj({
                ...addressObj,
                pincode:pin,
                city:pininfo.Taluk,
                district:pininfo.District,
                state:pininfo.State,
                country:pininfo.Country
            })
        
    }
    
    }
const handleLoginSubmit = async () => {
    setloginformData({...loginformData,isLoading:true});

    // Validate the form data here (e.g., check if email, phone, and password are valid)
    if (!loginformData.email || !loginformData.password) {
    //   setError('Please fill in all required fields.');
      setloginformData({...loginformData,isLoading:false});
      return;
    }
    try {
      const response = await axiosInstance.post('/login', loginformData); // Replace '/signup' with your API endpoint
      if (response.status === 200) {
        setLoginModal(true)
        cookie.set("userToken", response.data.token)
        mergeCart(false, response.data.user._id, router.query.cartId)
      } else {
      setloginformData({...loginformData,error:'Signup failed. Please try again later.'});
      }
    } catch (error) {
    //   console.error('Error:', error);
      setloginformData({...loginformData,error:error.response.data.message});
    } 
  };
  const mergeCart = async(mergeStatus, user_id, guest_cart_id)=>{
    let Response = await axiosInstance.post(`/mergeCart`,{mergeStatus, user_id, guest_cart_id})
    cookie.set("cartId", Response.data.data._id)
        setCartData(Response.data.data)
        setLoginModal(false)
        router.reload()
  }
  const getUserLocationInfo = async()=>{
    let Response = await axios.get("https://obl-js.orientbell.com/api/ipinfo2")
    if(Response.status == 200){
        setuserCountry(Response.data.response.country)
        setuserIP(Response.data.response.ip)
    }

}
    useEffect(()=>{
        if(router.query.cartId){
            setCurrency(cookie.get("currency") ? cookie.get("currency") : "INR")
            getCheckoutData()
            getUserLocationInfo()
        }
    },[router.query])
   const handleShippingCahnge = async(address)=>{
    try {
        setErrors({})
        setCartData({...cartData,shipping_address:address})
        let obj = {
            cartDetail:cartData.CartDetail,
             cartId:router.query.cartId,
             pincode:cookie.get("pinCode"),
             applied_coupons:AppliedCoupon,
             shipping_address:address._id
            }
            const encryptedObj = encryptData(obj);
            const Response = await axiosInstance.post('/updateCartWithShippingAddress',{ data: encryptedObj })
            const decryptedData = decryptData(Response.data.data);
    
        if(!cartData.extraDeliveryCharges && decryptedData.extraDeliveryCharges){
            swal("Extra Delivery Charges apply to this pincode")
        }
        setCartData(decryptedData)
    } catch (error) {
        swal(error.response.data.message)
        setCartData({...cartData,shipping_address:""})
    }
   }
   function areDatesEqualWithoutTime(date1, date2) {
    const year1 = date1.getFullYear();
    const month1 = date1.getMonth();
    const day1 = date1.getDate();
    const year2 = date2.getFullYear();
    const month2 = date2.getMonth();
    const day2 = date2.getDate();
    // console.log(year1 === year2 && month1 === month2 && day1 === day2)
    return year1 === year2 && month1 === month2 && day1 === day2;
   }  
   const setDeliveryDate = async(x)=>{
    // console.log(x,"..........")
    // console.log(new Date(x).toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit', }))
    let date = new Date(x).toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit', })
    let todayDate =  new Date(new Date(Settings.currentDate).toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }))
    let todayDate1 = new Date(new Date(Settings.currentDate).toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }))
    // date.setHours(date.getHours() + 5, date.getMinutes() + 30);
    let tomarrowDate = todayDate1.setDate(todayDate1.getDate() + 1);
    // setisTodaySelected(areDatesEqualWithoutTime(date, todayDate))
    // setisTomarrowSelected(areDatesEqualWithoutTime(date, tomarrowDate))
    setisTodaySelected(date == todayDate.toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit', }))
    setisTomarrowSelected(date == new Date(tomarrowDate).toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit', }))
    var currentDate = new Date();
    let options = { timeZone: "Asia/Kolkata", hour12: false, hour: "2-digit", minute: "2-digit" };
    let indianTime = currentDate.toLocaleTimeString('en-US', options);
    // const hours = indianTime.split(':')[0];
    // const minutes = indianTime.split(':')[1];
    setformattedTime(Number(indianTime.replace(":","")))

    setErrors({})
    // setCartData({...cartData,DeliveryDate:new Date(date), DeliveryTime:""})
    let obj = {
        cartDetail:cartData.CartDetail,
         cartId:router.query.cartId,
         pincode:cookie.get("pinCode"),
         applied_coupons:AppliedCoupon,
         DeliveryDate1:date,
         DeliveryTime:""
        }
        const encryptedObj = encryptData(obj);
        const Response = await axiosInstance.post('/updateCartWithDeliveryDate',{ data: encryptedObj })
        // if(Response.data.data.prices.grand_total > cartData.prices.grand_total){
        //     swal('Prices of some products have changed for this delivery date, take a look at your cart')
        // }
        const decryptedData = decryptData(Response.data.data);
        setCartData(decryptedData);
   }
   let checkSlotAvailabitityOnCart = (slot)=>{
          let prodds = cartData?.CartDetail?.filter((ccc)=>ccc[slot] == false)
          if(prodds.length == 0){
            return false
          } else {
            return `This slot is not available for ${prodds.map((cc)=>cc.product_name).join(', ')}`
          }
   }
   const setShipping = async(ship, price, courier = false, cartDataa = cartData.CartDetail)=>{
    // console.log("0000", ship)
    let ststtus
    if(!courier){
         ststtus = checkSlotAvailabitityOnCart(ship)
    }
    if(ststtus){
        swal(ststtus)
        return
    }
    setErrors({})
    // InitiatePaypalPayment("0GC52541N8674232T")
    setCartData({...cartData, deliveryCharges:price,
        deliverySlot:ship})
    let obj = {
        cartDetail:cartDataa,
         cartId:router.query.cartId,
         pincode:cookie.get("pinCode"),
         applied_coupons:AppliedCoupon,
         deliveryCharges:price,
         deliverySlot:ship
        }
        const encryptedObj = encryptData(obj);
        const Response = await axiosInstance.post('/updateCart',{ data: encryptedObj })
        const decryptedData = decryptData(Response.data.data);
        setCartData(decryptedData);
   }
   const selectDeliveryTime = async(time)=>{
    setErrors({})
    setCartData({...cartData, DeliveryTime:time})
    let obj = {
        cartDetail:cartData.CartDetail,
         cartId:router.query.cartId,
         pincode:cookie.get("pinCode"),
         applied_coupons:AppliedCoupon,
         DeliveryTime:time
        }
        const encryptedObj = encryptData(obj);
        const Response = await axiosInstance.post('/updateCart',{ data: encryptedObj })
        const decryptedData = decryptData(Response.data.data);
        setCartData(decryptedData);
   }
   const setPaymentMethod = async(method)=>{
    setErrors({})
    setCartData({...cartData, selected_payment_method:method})
    let obj = {
        cartDetail:cartData.CartDetail,
         cartId:router.query.cartId,
         pincode:cookie.get("pinCode"),
         applied_coupons:AppliedCoupon,
         selected_payment_method:method
        }
        const encryptedObj = encryptData(obj);
        const Response = await axiosInstance.post('/updateCart',{ data: encryptedObj })
        const decryptedData = decryptData(Response.data.data);
   }
   const onChangeGuestDetail = async (e)=>{
    setErrors({})
    // console.log("1100 name", e.target.name, " ", e.target.value)

  // Validate mobile number length
  if (e.target.name === 'userMobile') {
   
    let mobileNumber = e.target.value;
    // console.log("code", cCode, "mobile", mobileNumber)
    // setMobileWithoutCC(mobileNumber)
    // if (mobileNumber.length < 10 || mobileNumber.length > 13) {
    //   setErrors({ userMobile: 'Mobile number must be between 10 to 13 digits.' });
    // }
    
  }
    if(e.target.name == 'message_on_cake' && e.target.value.length > 30){
        swal('Cake message cannot exceed 30 characters')
        return
    }
    setCartData({
        ...cartData,
        [e.target.name]:e.target.value,
    })
    let tempObj={
        ...cartData,
        [e.target.name]:e.target.value,
        cartId:router.query.cartId,
        cartDetail:cartData.CartDetail
    }
    const encryptedObj = encryptData(tempObj);
const Response = await axiosInstance.post('/updateCart',{ data: encryptedObj })
   }
   const PayNow = async (obj)=>{
    if(Object.keys(obj)[0] == 'razorpay'){
        InitiateRazorpayPayment(Object.values(obj)[0])
    } else if(Object.keys(obj)[0] == 'paypal'){
        window.location = Object.values(obj)[0]
    }
}
 const placeOrder = async ()=>{
    const emailPattern = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/;
    const mobilePattern = /^[0-9]{10}$/; 
    setErrors({})
    let obj = {}
    if(!cartData.userName){
        obj = {...obj, userName: "This field is required"}
    }
    if(!cartData.userEmail){
        obj = {...obj, userEmail: "This field is required"}
    } else if (!emailPattern.test(cartData.userEmail)){
        obj = {...obj, userEmail: "You have entered an invalid email"}
    }
    if (!cartData.userMobile) {
        obj = { ...obj, userMobile: "This field is required" };
    } 
    // if (!cartData.countryCode) {
    //     obj = { ...obj, countryCode: "This field is required" };
    // } 
    // else if (!mobilePattern.test(cartData.userMobile)) {
    //     obj = { ...obj, userMobile: "You have entered an invalid mobile number" };
    // }
    if(!cartData.shipping_address){
        obj = {...obj, shipping_address: "Please select a shipping address"}
    }
    if(!cartData.billing_address){
        obj = {...obj, billing_address: "Please add a billing address"}
    }
    if(!cartData.DeliveryDate){
        obj = {...obj, DeliveryDate: "Please select a delivery date"}
    }
    if(!cartData.deliverySlot){
        obj = {...obj, deliverySlot: "Please select a delivery method"}
    }
    if(cartData.deliverySlot == 'fixedTimeDelivery' && !cartData.DeliveryTime){
        obj = {...obj, DeliveryTime: "Please select a time slot"}
    }
    if(!cartData.selected_payment_method){
        obj = {...obj, selected_payment_method: "Please select method"}
    }
    if(!cartData.occasion){
        obj = {...obj, occasion: "Please select an occasion"}
    }
    let obj2 = {
        userName : "Name",
        userEmail : "Email",
        userMobile: "Phone",
        // countryCode: "Country Code",
        shipping_address: "Shipping Address", 
        billing_address: "Billing Address", 
        DeliveryDate: "Delivery Date", 
        deliverySlot: "Shipping Method", 
        selected_payment_method: "Payment Option", 
        occasion: "Occasion",
        DeliveryTime:"Fixed time delivery Slot"
    }

    if(Object.keys(obj).length > 0){
        setErrors(obj)
        swal({
            title:"Error",
            text:`You have missed (${Object.keys(obj).map((cc)=>obj2[cc]).join(", ")}) which ${Object.keys(obj).length == 1 ? "is" : 'are'} mandatory field(s)`,
            icon:'error',
            button:'Ok'
        })
        window.scrollTo({
            top: 0,
            behavior: 'smooth',
          });
        return
    }

    try {
        setPlaceOrderLoading(true)
        let tempCurr= currency=='INR' ? Number(convertCurrency2(cartData.prices.grand_total, currency)).toFixed(0)
        : convertCurrency2(cartData.prices.grand_total, currency)
        
        // let Response = await axiosInstance.post("/createBookingFi",{addToCartID:cartData._id,
        //      yyy: btoa(currency),
        //      xxx :btoa(tempCurr),
        //      currency1: currency,
        //      amount1 :convertCurrency2(cartData.prices.grand_total, currency),
        //      userIP,userCountry
        //     })
        let tempObj ={
            addToCartID:cartData._id,
            yyy: btoa(currency),
            xxx :btoa(tempCurr),
            currency1: currency,
            amount1 :convertCurrency2(cartData.prices.grand_total, currency),
            userIP,userCountry
            }            
            const encryptedObj = encryptData(tempObj);
            let Response = await axiosInstance.post("/createBookingFi",{ data:encryptedObj})
            setPlaceOrderLoading(false)
        if(Response.status == 200){
            // trackPurchase(Response.data.order_id, "Website Order", tempCurr, cartData.deliveryCharges, cartData.prices?.subtotal_including_tax, cartData.CartDetail)
            if(cartData.selected_payment_method == 'Razorpay'){
                InitiateRazorpayPayment(Response.data.response, Response.data.order_id)
                setPayLinks({razorpay:Response.data.response})
            }  else if(cartData.selected_payment_method == 'CC Avenue') {
                // const newWindow = window.open();
                // newWindow.document.write(Response.data);
                const { encRequest, accessCode } = Response.data;
console.log("3434 cc avenue",encRequest , "access code",accessCode  )
console.log("res --", Response.data)
                const form = document.createElement('form');
                form.method = 'post';
                form.action = 'https://secure.ccavenue.com/transaction/transaction.do?command=initiateTransaction';
                form.id = 'ccavenue-payment-form'; // Unique ID for form

                const encRequestInput = document.createElement('input');
                encRequestInput.type = 'hidden';
                encRequestInput.name = 'encRequest';
                encRequestInput.value = encRequest;
                form.appendChild(encRequestInput);
    
                const accessCodeInput = document.createElement('input');
                accessCodeInput.type = 'hidden';
                accessCodeInput.name = 'access_code';
                accessCodeInput.value = accessCode;
                form.appendChild(accessCodeInput);
    
                document.body.appendChild(form);
                console.log("Submitting form to CCAvenue...");
                // form.submit();
                const appendedForm = document.getElementById('ccavenue-payment-form');                if (appendedForm) {
                    // console.log("Form successfully appended to DOM:", appendedForm);
                    // console.log("Form innerHTML:", appendedForm.innerHTML); // Check if inputs are there
    
                    // Submit the form
                    form.submit();
                } else {
                    console.error("Form not appended to DOM");
                }
    
            } else if(Response.data.redirect){
                setPayLinks({paypal:Response.data.redirect})
                window.location = Response.data.redirect
            }
        }
        // else{
        //     // swal(Response.response.error.data.message)
        //     swal('Something went wrong')
        // }
    } catch (error) {
        setPlaceOrderLoading(false)
        swal({
            title:'Error',
            text: error.response.data.message? error.response.data.message:"An error occured while placing the order.",
            icon:'warning',
            timer:3000
        })

    }
 }
 const InitiatePaypalPayment = async (orderId) => {
    try {
      window.paypal
        .Buttons({
          createOrder: (data, actions) => {
            return {
              value: "0GC52541N8674232T",
            };
          },
          onApprove: async (data, actions) => {
            try {
              const details = await actions.order.capture();
            } catch (error) {
            //   console.error('Error capturing payment:', error);
            }
          },
        })
        .render('#paypal-button-container');
    } catch (error) {
    //   console.error('Error initiating PayPal payment:', error);
    }
  };
  const InitiateRazorpayPayment = async (orderId, bookingCode) => {
    try {
        let options = {
            key: 'rzp_live_VNXYSvQTfkKI9M',
            // amount: parseFloat(cartData.prices.grand_total) * 100, // 2000 paise = INR 20, amount in paisa
            name: cartData.userName,
            description: "Purchase Description",
            order_id: orderId,
            handler: async (response) => {
                let UpdateOrder = await axiosInstance.post('/updateRazorpayPaymentStatus',{razorpay_orderid:orderId,payment : "Complete",bookingCode:bookingCode})
                if(UpdateOrder.status == 200 || UpdateOrder.status == 201){
                    // router.push('/thankyou')
                    window.location = `/checkout/onepage/success?booking_code=${UpdateOrder.data?.bookingCode ? UpdateOrder.data?.bookingCode : ""}`

                    // swal("Your orders is placed successfully")
                }
              
            },
            modal: {
              ondismiss: async(e) => {
               await axiosInstance.post('/updateRazorpayPaymentStatus',{razorpay_orderid:orderId,payment : "Failed",bookingCode:bookingCode})
              },
            },
            prefill: {
              name: cartData.userName,
              email: cartData.userEmail,
              contact: cartData.userMobile,
            },
          };
          const razorpay = new window.Razorpay(options);
          razorpay.open();
     
    } catch (error) {
    //   console.error('Error initiating payment:', error);
    }
  };
  
  const checkCourierItemsInCart = async () => {
    if (cartData && cartData.CartDetail && cartData.CartDetail.length > 0) {
      const courierItems = cartData.CartDetail.filter((obj) => obj.willBeDeliveredBy === 'TBDBCV');
     const nonCourierItem  =cartData.CartDetail.filter((obj) => obj.willBeDeliveredBy !== 'TBDBCV');
// console.log("0909", nonCourierItem)
const nonCourierProductNames = nonCourierItem.map((item) => item.product_name).join(', ');

      if (courierItems.length > 0) {
        const productDetails = courierItems.map((i) => ({
          productName: i.product_name,
          slaLowerLimit: i.slaLowerLimit,
          slaUpperLimit: i.slaUpperLimit,
        }));
  
        setContainsCourierItem(productDetails.map((item) => item.productName));
  
        if (cartData.CartDetail.length === courierItems.length) {
          setonlyCourierItemInCart(true);
        //   setShipping("courierDelivery", 0);
        setShipping("standardDelivery", 0);
          let allUpperSla = courierItems.map((i) => i.slaUpperLimit);
          let maxSlaUpperLimit = Math.max(...allUpperSla);
          let dateToday = new Date();
          dateToday.setDate(dateToday.getDate() + maxSlaUpperLimit);
          setDeliveryDate(dateToday, true);
          const productMessages = productDetails.map(
            (item) =>
              `${item.productName} will take ${item.slaLowerLimit} to ${item.slaUpperLimit} days to be delivered`
          ).join('\n');
    
          swal({
            title: "Courier Items Found",
            text: productMessages,
            icon: "info",
            button: "OK",
          });
          return true; // Return true indicating only courier items in cart
        } else {
            const productMessages = productDetails.map(
                (item) =>
                  `${item.productName} will take ${item.slaLowerLimit} to ${item.slaUpperLimit} days to be delivered`
              ).join('\n');
              

              
              const nonCourierMessages = `Delivery date applies to: ${nonCourierProductNames}`;
              const combinedMessages = `${productMessages}\n\n${nonCourierMessages}`;
              
      
              
              swal({
                title: "Courier Items Found",
                text: combinedMessages,
                icon: "info",
                button: "OK",
              });
          setonlyCourierItemInCart(false);
          return false;
        }
  
        const productMessages = productDetails.map(
          (item) =>
            `${item.productName} will take ${item.slaLowerLimit} to ${item.slaUpperLimit} days to be delivered`
        ).join('\n');
  
        swal({
          title: "Courier Items Found",
          text: productMessages,
          icon: "info",
          button: "OK",
        });
      }
    }
    return false; // Return false if there are no courier items or mixed items
  };
  const setDeliveryForCourierItems = async (products, currentDate)=>{
  let isallCourierItems = products.every((cc)=>cc. willBeDeliveredBy== "TBDBCV")
  if(isallCourierItems){
 let upperSla = 0
 for(let p of products){
    if(p.slaUpperLimit > upperSla){
        upperSla = p.slaUpperLimit
    }
    let currentIndiaDate = new Date(new Date(currentDate).toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
    currentIndiaDate.setDate(currentIndiaDate.getDate() + upperSla);
    // console.log(currentDate,"Settings.currentDateSettings.currentDate")
   await  setDeliveryDate(currentIndiaDate)
    // setShipping("courierDelivery", 0);
    setShipping("courierDelivery", 0, true, products);
    setHideDeliveryDate(true)
 }
  }
  }
  const getDeliveryDate = (sla) => {
    let currentIndiaDate = new Date(new Date(Settings.currentDate).toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
    currentIndiaDate.setDate(currentIndiaDate.getDate() + sla);
    const options = { day: 'numeric', month: 'long' };
    return `Expected Delivery on or before ${currentIndiaDate.toLocaleDateString('en-GB', options)}`;
}
const getDeliveryDate2 = (sla) => {
    let currentIndiaDate = new Date(new Date(sla).toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
    // currentIndiaDate.setDate(currentIndiaDate.getDate() + sla);
    const options = { day: 'numeric', month: 'long' };
    return `Scheduled Delivery on ${currentIndiaDate.toLocaleDateString('en-GB', options)}`;
}
  useEffect (()=>{
    // checkCourierItemsInCart()
  },[onlyCourierItemInCart])
  return (
   <>
   <PayPalScriptProvider options={{ 'client-id': 'AT4JzRCiDpBK0srWBvvg0dq-VfkqfnT9SkOqOU-kUZAc3lNdk2ykYvXQGxKJ' }}>
   <div id="paypal-button-container"></div>
    </PayPalScriptProvider>
   <Head>
   {/* <script src="https://www.paypal.com/sdk/js?client-id=AT4JzRCiDpBK0srWBvvg0dq-VfkqfnT9SkOqOU-kUZAc3lNdk2ykYvXQGxKJ"></script> */}
   <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
   </Head>
   {/* <div id="paypal-button-container"></div> */}
   {(loading || !Settings) ? <ReactLoading type={'bubbles'} color={'#D5683F'} height={'100%'} width={'35%'} /> :  <main class="page-content">
    <div class="flora-full-container">
        <div class="flora-row checkout-page-wraper">
            <div class="flora-half-col checkout-left-part">
                <div class="customer-detail-checkout checkout-bg">
                    <div className="checout-inner-form-content ">
                    {IsUserLoggedIn ? <>
                        <h2>Customer Details </h2>
                        <div className="flora-row">
                            <div class="form-group">
                                <label class="product-small-heading">Name : <span>{cartData.userName}</span></label>
                            </div>
                           
                            <div class="form-group">
                                <label class="product-small-heading">Email : <span>{cartData.userEmail}</span></label>
                            </div>
                            {
                                UserData.userMobile ? 
                            <div class="form-group">
                                <label class="product-small-heading">Mobile Number : <span>{cartData.userMobile}</span></label>
                            </div>:
                            <div class="form-group">
                            <label class="product-small-heading">Mobile Number</label>
                            <input type="text" readonly name="userMobile" value={cartData.userMobile} placeholder="Enter your phone number" class="form-control" onChange={onChangeGuestDetail}/>
                            {Errors?.userMobile && <p className="validation-error">{Errors?.userMobile}</p>}
                       
                        </div>
                            }
                        </div>
                    </> : <>
                    <h2>Checkout as Guest   <button onClick={()=>setLoginModal(true)}>Login</button></h2>
                    <div className="flora-row">
                        <div class="form-group">
                            <label class="product-small-heading">Name <span className="ast-checkout">*</span></label>
                            <input type="text" readonly name="userName" value={cartData.userName} placeholder="Enter your  Name" class="form-control" onChange={onChangeGuestDetail}/>
                        {Errors?.userName && <p className="validation-error">{Errors?.userName}</p>}
                        </div>
                        <div class="form-group country-code-mob-box checkout-pg">
                            
                            <label class="product-small-heading">Mobile Number<span className="ast-checkout">*</span></label>

                    




                            <select name ='countryCode' value ={cartData.countryCode} onChange={onChangeGuestDetail}>
                            {countryCodes.map((c) => (
        <option key={c.cc} value={c.code}>
          <div>
            {/* <ReactCountryFlag countryCode={c.cc} svg /> */}
            {`${c.name} ${c.code}`}
          </div>
        </option>
      ))}
      </select>
                            <input type="text" readonly name="userMobile" value={cartData.userMobile} placeholder="Phone number" class="form-control" onChange={onChangeGuestDetail}/>
                            {Errors?.userMobile && <p className="validation-error">{Errors?.userMobile}</p>}
                       
                        </div>
                        <div class="form-group full-width">
                            <label class="product-small-heading">Email<span className="ast-checkout">*</span></label>
                            <input type="email" readonly name="userEmail" value={cartData.userEmail} placeholder="Enter your email" class="form-control" onChange={onChangeGuestDetail}/>
                            {Errors?.userEmail && <p className="validation-error">{Errors?.userEmail}</p>}
                       
                        </div>
                        </div> 
                    </>}
                    <div className="flora-row occasion-box-checkout">
                        <div class="form-group full-width">
                            <label class="product-small-heading">Occasion<span className="ast-checkout">*</span></label>
                            <select name ="occasion" placeholder="Select Occasion" value={cartData?.occasion} class="form-control" onChange={onChangeGuestDetail}>
                            <option value={null}>Select Occasion</option>
                                {Array.isArray(Settings?.occasion) && Settings.occasion.filter((cur)=>cur.status).map((occ)=>{
                                    return ( <option value={occ.name}>{occ.name}</option>)
                                })}
                            </select>
                            {Errors?.occasion && <p className="validation-error">{Errors?.occasion}</p>}

                        </div>
                        {/* <div class="form-group full-width">
                            <label class="product-small-heading">Cake Message</label>
                            <textarea type="text" readonly name="message_on_cake" placeholder="Happy Birthday Saif." class="form-control" value={cartData.message_on_cake} onChange={onChangeGuestDetail}></textarea>
                        </div> */}
                        </div>
                   </div>
                </div>
                <div class="checkout-shipping-address checkout-bg">
                    {/* <h2 className="flora-row">Shipping Address  {ShippingAddress?.length == 0 && <span className="add-icon-address">Add <img src="img/add-icon.svg" onClick={()=>setShowAddAddress('shipping')}/></span>  }</h2> */}
                    <h2 className="flora-row">Shipping Address* {(IsUserLoggedIn || ShippingAddress?.length == 0) && <span className="add-icon-address"><button className='fill-button' onClick={()=>setShowAddAddress('shipping')}>Add</button></span>}  </h2>
                    {Errors?.shipping_address && <p className="validation-error">{Errors?.shipping_address}</p>}

                    <div class="shippping-address-box">
                        {
                            (ShippingAddress?.length > 0) && ShippingAddress.map((address)=>{
                                return(
                                    <>
                                    <div className="shipping-address-list-view">
                                    <input type="radio" name="address" checked={address._id == cartData.shipping_address || address._id == cartData.shipping_address?._id} onChange={(e)=>handleShippingCahnge(address)}/>
                                    <span class="shipping-custom-radio" ></span>
                                    {/* <h6 class="product-small-heading">Address <a href="#"><img src="img/edit-icon.svg"/></a></h6> */}
                                    {/* <p>117, KC Rd, Block J, New Industrial Twp 5, New Industrial Town, Faridabad, Haryana 121001, India, near trt</p> */}
                                    <p>
  {address.name && `${address.name} `}
  {address.telephone && `${address.telephone} `}
  <br />
  {address.houseNo && `${address.houseNo}, `}
  {address.street && `${address.street} `}
  {address.city && `${address.city}, `}
  {address.district && `${address.district}, `}
  {address.state && `${address.state} `}
  {address.pincode && `${address.pincode}`}
  <br />
  {address.locality && `${address.locality}`}
  <br />
  {address.country && `${address.country}`}
  <br />
  {address.address_type && `${address.address_type}`}
  <span onClick={() => {
    setShowAddAddress(true);
    setAddressObj({ ...address, isEdit: true });
  }}>
    <i class="fa-solid fa-pencil"></i>
  </span>
</p>
                        </div>
                                </>
                                )
                            })
                        }
                    </div>
                </div>
                 
                <div class="checkout-shipping-address checkout-bg">
                    {/* <h2>Billing Address {!cartData.billing_address && <span className="add-icon-address">Add <img src="img/add-icon.svg" onClick={()=>setShowAddAddress('billing')}/></span>}</h2> */}
                    <h2>Billing Address* {!cartData.billing_address && <span className="add-icon-address"><button className='fill-button' onClick={()=>{
                        let obj = {...addressObj}
                        if(cartData.userName && !obj?.name){
                            obj = {
                                ...obj,
                                name:cartData.userName}
                        }
                        if(cartData?.userMobile  && !obj?.telephone){
                            let fullNumber;
                            if(cartData.countryCode){
                                fullNumber=cartData.countryCode+cartData.userMobile
                              
                            }
                            
                            else if(!cartData.countryCode){
                                fullNumber=cartData.userMobile

                            }
                          
                            obj = {
                                ...obj,
                                telephone:fullNumber}
                        }
                        setAddressObj({...obj})
                        setShowAddAddress('billing')
                    }}>Add</button></span>}</h2>
                    {Errors?.billing_address && <p className="validation-error">{Errors?.billing_address}</p>}
                    <div class="shippping-address-box checkout-billing-address-edit">
                        {cartData.billing_address &&<><p>
  {cartData.billing_address.name && `${cartData.billing_address.name} `}
  {cartData.billing_address.telephone && `${cartData.billing_address.telephone} `}
  <br />
  {cartData.billing_address.houseNo && `${cartData.billing_address.houseNo}, `}
  {cartData.billing_address.street && `${cartData.billing_address.street} `}
  {cartData.billing_address.city && `${cartData.billing_address.city}, `}
  {cartData.billing_address.district && `${cartData.billing_address.district}, `}
  {cartData.billing_address.state && `${cartData.billing_address.state} `}
  {cartData.billing_address.pincode && `${cartData.billing_address.pincode}`}
  <br />
  {cartData.billing_address.locality && `${cartData.billing_address.locality}`}
  <br />
  {cartData.billing_address.country && `${cartData.billing_address.country}`}
  <br />
  {cartData.billing_address.address_type && `${cartData.billing_address.address_type}`}
  <span className="edit-billing-pencil" onClick={() => {
    setShowAddAddress(true);
    setAddressObj({ ...cartData.billing_address, isEdit: true });
  }}>
    <i class="fa-solid fa-pencil"></i>
  </span>
</p>

                        </>
                         }
                    </div>
                </div>
                
            </div>
            <div class="flora-half-col checkout-section-right">
            <div class="checkout-mthod">
                    <div class="checkout-shipping checkout-bg">
                        <h2>Shipping Details</h2>
                        
                        <form className="flora-row">
                        {!HideDeliveryDate && <div class="form-group full-width delivery-calendar-cion">
                                <label class="product-small-heading">Delivery Date<span className="ast-checkout">*</span></label>
                               
                                <DatePicker  
                                  selected={cartData.DeliveryDate ? new Date(new Date(cartData.DeliveryDate).toLocaleString('en-US', { timeZone: 'Asia/Kolkata' })) : null}
                              onChange={(date) => { setDeliveryDate(date) }}
                            minDate={new Date(new Date(Settings.currentDate).toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }))}
                            maxDate={new Date(new Date().setMonth(new Date().getMonth() + 3))}
                            dateFormat={"dd-MM-yyyy"}
    excludeDates={blockedDates} 
    placeholderText={"DD-MM-YY"}
/>
                                 {Errors?.DeliveryDate && <p className="validation-error">{Errors?.DeliveryDate}</p>}
                                 <i class="fa-regular fa-calendar"></i>
                            </div>}
                            {(!cartData.extraDeliveryCharges && !onlyCourierItemInCart && !HideDeliveryDate) &&
                            <div className="form-group full-width">
                            <div class="time-slot">
                            <p class="product-small-heading">Shipping Method<span className="ast-checkout">*</span></p>
                            <ul>
                                {Settings.Standard_delivery && 
                                <li>
                                    <label>
                                    <div class="price-method-left">
                                        <input type="radio" name="pay" checked = {cartData.deliverySlot == "standardDelivery"} onChange={()=>setShipping("standardDelivery", Settings.Standard_delivery_price)}/>
                                        <span class="price-radio-btn"></span>
                                        <strong>{convertCurrency(Settings.Standard_delivery_price, currency)}</strong>
                                        <span class="payment-text">Standard Delivery (09:00 am to 9:00 pm IST)</span>
                                    </div>
                                    </label>
                                </li> }
                               
                                {
                                    Settings.MidNightDelivery &&   <li>
                                    <label>
                                    <div class="price-method-left">
                                        <input type="radio" name="pay" checked = {cartData.deliverySlot == "midNightDelivery"} onChange={()=>setShipping("midNightDelivery", Settings.MidNightDelivery_price)}/>
                                        <span class="price-radio-btn"></span>
                                        <strong>{convertCurrency(Settings.MidNightDelivery_price, currency)}</strong>
                                        <span class="payment-text">Midnight Delivery (11:00 pm to 12:30 am IST)</span>
                                    </div>
                                    {
                                     cartData.deliverySlot == "midNightDelivery" &&   
                                    <p> Delivery date for midnight orders should be one day in advance from the occasion date</p>
                                    }
                                    </label>
                                </li>
                                }
                                 {
                                    (Settings.FixedTimeDelivery && cartData.DeliveryDate) &&  <li>
                                    <label>
                                    <div class="price-method-left">
                                        <input type="radio" name="pay" checked = {cartData.deliverySlot == "fixedTimeDelivery"} onChange={()=>setShipping("fixedTimeDelivery", Settings.FixedTimeDelivery_price)}/>
                                        <span class="price-radio-btn"></span>
                                        <strong>{convertCurrency(Settings.FixedTimeDelivery_price, currency)}</strong>
                                       
                                        <span class="payment-text">Fixed Time 
                                        {/* {!cartData.DeliveryDate && <span>(Select Delivery Date first)</span>} */}
                                        </span>
                                    </div>
                                    </label>
                                </li>
                                }
                            </ul>
                        </div>
                        {Errors?.deliverySlot && <p className="validation-error">{Errors?.deliverySlot}</p>}
                            </div>}
                            {(cartData.deliverySlot == "fixedTimeDelivery" && cartData.DeliveryDate) &&
                            <div className="form-group full-width">
                            <div className="fixed-slot-box">
                                <h6 className="product-small-heading">Select a slot</h6>
                                {Settings.FixedTimeDeliverySlots.filter((cur)=>cur.status).map((cc)=>{
                                    if(isTodaySelected){
                                        if(formattedTime < (cc?.cutofTime ? Number(cc?.cutofTime.replace(":","")) : 0)){
                                            return (
                                                <span className={cartData.DeliveryTime == cc.slot_level ? "selected-delivery-slot" : "delivery-slot"} onClick={()=>selectDeliveryTime(cc.slot_level)}>{cc.slot_level}</span>
                                            )  
                                        }
                                    } else if(isTomarrowSelected){
                                        if(formattedTime < (cc?.nextDayCutOffTime ? Number(cc?.nextDayCutOffTime.replace(":","")) : 0)){
                                            return (
                                                <span className={cartData.DeliveryTime == cc.slot_level ? "selected-delivery-slot" : "delivery-slot"} onClick={()=>selectDeliveryTime(cc.slot_level)}>{cc.slot_level}</span>
                                            )  
                                        }
                                    } else {
                                        return (
                                            <span className={cartData.DeliveryTime == cc.slot_level ? "selected-delivery-slot" : "delivery-slot"} onClick={()=>selectDeliveryTime(cc.slot_level)}>{cc.slot_level}</span>
                                        ) 
                                    }
                                })}
                                </div>
                        {Errors?.DeliveryTime && <p className="validation-error">{Errors?.DeliveryTime}</p>}

                            </div>

                                }
                            <div class="form-group half-width">
                                <label class="product-small-heading">Order Message</label>
                                <textarea type="text" class="form-control" name="message_on_letter" value={cartData.message_on_letter} onChange={onChangeGuestDetail}/>
                            </div>
                            {IsCake &&
                            <div class="form-group half-width">
                                <label class="product-small-heading">Cake Message</label>
                                <input type="text" class="form-control"  placeholder="Happy Birthday Saif." name="message_on_cake" value={cartData.message_on_cake} onChange={onChangeGuestDetail}/>
                            </div>}
                            <div class="form-group half-width">
                                <label class="product-small-heading">From</label>
                                <input type="text" class="form-control" name="senderName" value={cartData.senderName} onChange={onChangeGuestDetail}/>
                            </div>
                            <div class="form-group half-width">
                                <label class="product-small-heading" >Delivery Instruction(if any)</label>
                                <input type="text" class="form-control" name="delivery_instructions" value={cartData.delivery_instructions} onChange={onChangeGuestDetail}/>
                            </div>
                        </form>
                    </div>
                    <div class="checkout-payment checkout-bg">
                        <h2>Payment Method*</h2>
                        <ul>
                            {/* <li>
                                <label class="flora-radio">
                                <input type="radio" name="pay1" checked = {cartData.selected_payment_method == "Paypal"} onChange={()=>setPaymentMethod("Paypal")}/>
                                    <span class="payment-custom-radio-btn"></span>
                                    <span class="payment-text">Paypal</span>
                                </label>
                            </li> */}
                            {(Settings.paypalStatus && currency != 'INR') && <li>
                                <label class="flora-radio">
                                <input type="radio" name="pay1" checked = {cartData.selected_payment_method == "Paypal"} onChange={()=>setPaymentMethod("Paypal")}/>
                                    <span class="payment-custom-radio-btn"></span>
                                    <span class="payment-text">PayPal</span>
                                </label>
                            </li>}
                            {Settings.razorpayStatus &&  <li>
                                <label class="flora-radio">
                                <input type="radio" name="pay12" checked = {cartData.selected_payment_method == "Razorpay" || cartData.selected_payment_method == "CC Avenue"} onChange={()=>setPaymentMethod("Razorpay")}/>
                                    <span class="payment-custom-radio-btn"></span>
                                    <span class="payment-text">Credit Card/ Debit Card/ UPI/ Wallet/ Net Banking</span>
                                </label>
                                <div style={{marginLeft:"30px"}}>
                                
                            <li className="payment-list-method">
                                <label class="flora-radio">
                                <input type="radio" name="pay1" checked = {cartData.selected_payment_method == "Razorpay"} onChange={()=>setPaymentMethod("Razorpay")}/>
                                    <span class="payment-custom-radio-btn"></span>
                                    {/* <span class="payment-text"><span>Option 1</span> <img src="/razor.png"/></span> */}
                                    <span class="payment-text"> <img src="/razor.png"/></span>

                                </label>
                            </li>
                         
                            {/* <li className="payment-list-method">
                                <label class="flora-radio">
                                <input type="radio" name="pay1" checked = {cartData.selected_payment_method == "CC Avenue"} onChange={()=>setPaymentMethod("CC Avenue")}/>
                                    <span class="payment-custom-radio-btn"></span>
                                    <span class="payment-text"><span>Option 2 </span><img src="/cc.png"/></span>
                                </label>
                            </li> */}
                         
                                </div>
                            </li>}
                            {/* {currency == 'INR' && 
                            <li>
                                <label class="flora-radio">
                                <input type="radio" name="pay1" checked = {cartData.selected_payment_method == "CC Avenue"} onChange={()=>setPaymentMethod("CC Avenue")}/>
                                    <span class="payment-custom-radio-btn"></span>
                                    <span class="payment-text">CC Avenue</span>
                                </label>
                            </li>} */}
                        </ul>
                        {Errors?.selected_payment_method && <p className="validation-error">{Errors?.selected_payment_method}</p>}
                        <div class="discount-code">
                        <h2>Apply Discount Code</h2>
                        <form>
                            <div class="form-group flora-row">
                                <div class="discount-input"><input type="text" value={AppliedCoupon ? AppliedCoupon : Coupon} placeholder="Enter discount code" class="form-control" onChange={(e)=>{
                                    if(!AppliedCoupon){
                                        setCoupon(e.target.value)
                                    }

                                }}/></div>
                                {AppliedCoupon ? <button type="button" class="flora-blank-button" onClick={()=>removeCoupan()}>Remove</button> :
                                <button type="button" class="flora-blank-button" onClick={()=>applyCoupon()}>Apply Discount</button>}
                            </div>
                        </form>
                    </div>
                    </div>
                </div>
                
                <div class="shopping-cart-box">
                        <h2>Shopping Cart</h2>
                        <div class="shopping-wrp-box">
                            {Array.isArray(cartData.CartDetail) && cartData.CartDetail.map((prod, index)=>{
                                return (
                                    <div class="flora-row shopping-list">
                                <div class="cart-fig">
                                    <img src={`${ApiBaseUrl}/upload/${prod.images[0]}`}/>
                                </div>
                                <div class="cart-text">
                                    <div class="cart-detail-product">
                                            <div class="cart-product-name">
                                                <h6>{prod.product_name}</h6>
                                                {prod.variant_name &&<span>{prod.variant_name.split('__').filter((cu,ind)=>ind%2).join(" , ")}</span>}
                                                {(Settings?.currentDate && prod.slaUpperLimit) ? <p className="sla-display">{getDeliveryDate(prod.slaUpperLimit)}</p> : cartData.DeliveryDate ? <p className="sla-display">{getDeliveryDate2(cartData.DeliveryDate)}</p> : ""}
                                            </div>
                                            <div class="cart-product-price">
                                                <p class="flora-prime-text-color">{convertCurrency(prod.totalprice, currency)}</p>
                                            </div>
                                            <div className="product-qty-row flora-row">
											<div className="input-group quantity-selector">
												 <button type="button" className="btn btn-icon btn-decrease" aria-describedby="inputQuantitySelector" data-bs-step="down" onClick={()=>decreaseQunatity(prod)}>
													 - 
												  </button>
												<input type="number" id="inputQuantitySelector" className="form-control" aria-live="polite" data-bs-step="counter" name="quantity" title="quantity" value={prod.qty} min="0" max="10" step="1" data-bs-round="0" aria-label="Quantity selector"  />
												 
												  <button type="button" className="btn btn-icon btn-increase" aria-describedby="inputQuantitySelector" data-bs-step="up" onClick={()=>increaseQunatity(prod)}>
													 + 
												  </button>
											</div>
                                            <div className="cart-delete-section" onClick={()=>removeItemFromCart(index, prod.product_name)}>
												<img src="/img/delete-icon.svg" />
											</div>
										</div>
                                    </div>
                                </div>
                            </div>
                                )
                            })}
                        </div>
                    </div>
                    <div class="cart-summary">
                        <h2>Summary</h2>
                        <div class="cart-summary-data">
                            <table cellpadding="0" cellspacing="0" width="100%">
                                <tbody>
                                    <tr>
                                        <td>Sub-total</td>
                                        <td>{convertCurrency(cartData.prices?.subtotal_excluding_tax, currency)}</td>
                                    </tr>
                                    {/* <tr>
                                        <td>Tax</td>
                                        <td>{convertCurrency((cartData.prices?.subtotal_including_tax - cartData.prices?.subtotal_excluding_tax), currency)}</td>
                                    </tr> */}
                                    {(cartData.deliveryCharges || cartData.deliverySlot == "standardDelivery") && <tr>
                                        <td>Delivery Charges {cartData.deliverySlot == "fixedTimeDelivery" && '( Fixed Time )'} {cartData.deliverySlot == "midNightDelivery" && '( Mid-Night )'}</td>
                                        <td>{convertCurrency(cartData.deliveryCharges, currency)}</td>
                                    </tr>}
                                    {/* {cartData.extraDeliveryCharges && 
                                    <tr>
                                        <td>Extra Delivery Charges</td>
                                        <td>{convertCurrency(cartData.extraDeliveryCharges, currency)}</td>
                                    </tr>} */}
                                    <tr>
                                        <td>Discount</td>
                                        <td>{convertCurrency(cartData?.prices?.discount, currency)}</td>
                                    </tr>
                                </tbody>
                                <tfoot>
                                    <tr>
                                        <td><strong>Order Total</strong></td>
                                        <td><span class="flora-prime-text-color">{convertCurrency(cartData?.prices?.grand_total, currency)}</span></td>
                                    </tr>
                                </tfoot>
                            </table>
                            {/* {
                                Object.keys(PayLinks).length > 0 ? <div class="cart-checkout">
                                <button onClick={()=>PayNow(PayLinks)} type="button" class="flora-bright-button">Complete Payment</button>
                            </div> :
                            <div class="cart-checkout">
                                <button onClick={()=>placeOrder()} type="button" disabled={PlaceOrderLoading} class="flora-bright-button">{PlaceOrderLoading ? "Placing ..." : "Place Order"}</button>
                            </div>} */}
                            <div class="cart-checkout">
                                <button onClick={()=>placeOrder()} type="button" disabled={PlaceOrderLoading} class="flora-bright-button">{PlaceOrderLoading ? "Placing ..." : "Place Order"}</button>
                            </div>
                        </div>
                    </div>
            </div>
        </div>
         </div>
         <Modal show={LoginModal} className="common-loign-form" onHide={()=>{
   setLoginModal(false)
 }}>
 
 <Modal.Header closeButton>
           <Modal.Title>Login</Modal.Title>
         </Modal.Header>
         <Modal.Body>
         <div className="">
            <form onSubmit={(e)=>{
                e.preventDefault()
                handleLoginSubmit()

            }}>
              <div className="form-group">
                <label className="product-small-heading">Email</label>
                <input
                  type="email"
                  required
                  className="form-control"
                  name="email"
                  value={loginformData.email}
                  onChange={(e)=>{
                    setloginformData({
                        ...loginformData,
                        email:e.target.value,
                        error:""
                    })
                  }}
                />
              </div>
              <div className="form-group">
                <label className="product-small-heading">Password</label>
                <input
                  type="password"
                  required
                  className="form-control"
                  name="password"
                  value={loginformData.password}
                  onChange={(e)=>{
                    setloginformData({
                        ...loginformData,
                        password:e.target.value,
                        error:""
                    })
                  }}
                />
              </div>
              <div className="form-group">
              <span class="rember"><a href="/forgot-password" style={{color: "#3d4094",textDecoration:"none", fontSize:"12px"}}>Forgot password?</a></span>
			<span class="dt-actoun-not"><a href="/signup">Don’t have account?</a></span>
              </div>
              <div className="form-group">
                <button
                  type="submit"
                  className="flora-bright-button"
                  disabled={loginformData.isLoading}
                >
                  {loginformData.isLoading ? 'Logging in...' : 'Login'}

                  {/* Login */}
                </button>
              </div>
            </form>
            {loginformData.error && <p className="error-message">{loginformData.error}</p>}
          </div>
                 </Modal.Body>
         
 </Modal>
 <Modal className="checkout-form-popup" show={showAddAddress} onHide={()=>{
     setAddressObj({
        name:"",
        telephone:"",
        houseNo:"",
        street :"",
        city:"",
        district:"",
        state:"",
        pincode:"",
        locality:""
       })
    setShowAddAddress(false)}} >
    <Modal.Header closeButton>
          <Modal.Title>{addressObj?.isEdit ? 'Edit Address' : 'Add Address'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
        <Form className="flora-row" onSubmit={(e)=>{
    e.preventDefault()
    if(addressObj?.isEdit){
        // editAddress()
        if(addressObj.telephone>0 && (addressObj.telephone.length < 10 || addressObj.telephone.length>15)){
            swal({
                title:'Oops',
                text:'Please enter valid phone number!',
            })
        }
        else{
            editAddress()
            if(addressObj._id==cartData?.shipping_address?._id){

                handleShippingCahnge(addressObj)
            }
        }
    }else {
        if(addressObj.telephone>0 && (addressObj.telephone.length < 10 || addressObj.telephone.length>15)){
            swal({
                title:'Oops',
                text:'Please enter valid phone number!',
            })
        }
        else{
        addNewAddress(showAddAddress)
        }
    }
  }}>

     {/* form fields for address details */}
    
     <Form.Group className="form-group flora-half-col" controlId="formBasicEmail">
     <label className="product-small-heading">Name <span className="ast-checkout">*</span></label>
<Form.Control type="text"   value={addressObj.name}  required onChange={(e)=>{
         setAddressObj({
          ...addressObj,
          name :e.target.value
        })
      }}/>
</Form.Group>
<Form.Group className="form-group flora-half-col" controlId="formBasicPassword">
<label className="product-small-heading">Address Type {(showAddAddress == 'shipping' || addressObj.type == 'shipping') ? <span className="ast-checkout">*</span>: ''}</label>
<Form.Select name="addressType" value={addressObj.address_type} onChange={(e)=>{
 setAddressObj({
  ...addressObj,
  address_type :e.target.value
})
}} required={(showAddAddress == 'billing' || addressObj.type == 'billing') ? false: true}>
        <option value=""> Address Type</option>
        <option value='Home'>Home</option>
        <option value='Office'> Office</option>
        <option value='Other'> Other</option>
        
        </Form.Select>	
</Form.Group>
<Form.Group className="form-group flora-half-col" controlId="formBasicEmail">
  <label className="product-small-heading">Phone Number <span className="ast-checkout">*</span></label>
  <Form.Control
    type="number"  
    required
    value={addressObj.telephone}
    onChange={(e) => {
      const phoneNumber = e.target.value;
      if (/^\d{10,15}$/.test(phoneNumber)) {
        // Valid phone number length is 10 to 13 digits to allow then to add + and country code
        setAddressObj({
          ...addressObj,
          telephone: phoneNumber
        });
      } else {
      
        setAddressObj({
          ...addressObj,
          telephone: phoneNumber
        });
      }
    }}
  />
  {/* {addressObj?.telephone?.length > 0 && (addressObj?.telephone?.length < 10 || addressObj?.telephone?.length > 13) && (
    <p className="error-message">Invalid Mobile Number</p>
  )} */}
</Form.Group>


      <Form.Group className="form-group flora-half-col" controlId="formBasicEmail">
      <label className="product-small-heading">House No. {(showAddAddress == 'shipping' || addressObj.type == 'shipping') ? <span className="ast-checkout">*</span>: ''}</label>
<Form.Control type="text"    required={(showAddAddress == 'billing' || addressObj.type == 'billing') ? false: true} value={addressObj.houseNo} onChange={(e)=>{
         setAddressObj({
          ...addressObj,
          houseNo :e.target.value
        })
      }}/>
</Form.Group>
  <Form.Group className="form-group flora-half-col" controlId="formBasicEmail">
  <label className="product-small-heading">Street {(showAddAddress == 'shipping' || addressObj.type == 'shipping') ? <span className="ast-checkout">*</span>: ''}</label>
<Form.Control type="text"  required={(showAddAddress == 'billing' || addressObj.type == 'billing') ? false: true}  value={addressObj.street} onChange={(e)=>{
         setAddressObj({
          ...addressObj,
          street :e.target.value
        })
      }}/>
</Form.Group>
<Form.Group className="form-group flora-half-col" controlId="formBasicPassword">
<label className="product-small-heading">Pincode <span className="ast-checkout">*</span></label>
  <Form.Control type="text"  required  value={addressObj.pincode} onChange={(e)=>{
    if(String(e.target.value).length == 6){
        getPincodeInfo(e.target.value)
    }
 setAddressObj({
  ...addressObj,
  pincode :e.target.value
})
}}/>
</Form.Group>
<Form.Group className="form-group flora-half-col" controlId="formBasicPassword">
<label className="product-small-heading">City {(showAddAddress == 'shipping' || addressObj.type == 'shipping') ? <span className="ast-checkout">*</span>: ''}</label>
  <Form.Control type="text"   required={(showAddAddress == 'billing' || addressObj.type == 'billing') ? false: true}  value={addressObj.city} onChange={(e)=>{
         setAddressObj({
          ...addressObj,
          city :e.target.value
        })
      }}/>
</Form.Group>
  <Form.Group className="form-group flora-half-col" controlId="formBasicPassword">
  <label className="product-small-heading">District {(showAddAddress == 'shipping' || addressObj.type == 'shipping') ? <span className="ast-checkout">*</span>: ''}</label>
  <Form.Control type="text"   required={(showAddAddress == 'billing' || addressObj.type == 'billing') ? false: true} value={addressObj.district} onChange={(e)=>{
         setAddressObj({
          ...addressObj,
          district :e.target.value
        })
      }}/>
</Form.Group>

{(showAddAddress == 'billing' || addressObj.type == 'billing') && <Form.Group className="form-group flora-half-col" controlId="formBasicPassword">
<label className="product-small-heading">Country {(showAddAddress == 'billing' || addressObj.type == 'billing') ? <span className="ast-checkout">*</span>: ''}</label>
<Form.Select name="state" required  value={addressObj.country} onChange={(e)=>{
 setAddressObj({
  ...addressObj,
  country :e.target.value
})
}}>
        <option value="">Select Country</option>
        {Countries.sort().map((sta)=><option value={sta}>{sta}</option>)}
        </Form.Select>	
</Form.Group>}
{(addressObj.country == 'India' || !addressObj.country) ?  <Form.Group className="form-group flora-half-col" controlId="formBasicPassword">
<label className="product-small-heading">State {(showAddAddress == 'shipping' || addressObj.type == 'shipping') ? <span className="ast-checkout">*</span>: ''}</label>
<Form.Select name="state" required={(showAddAddress == 'billing' || addressObj.type == 'billing') ? false: true}  value={addressObj.state} onChange={(e)=>{
 setAddressObj({
  ...addressObj,
  state :e.target.value
})
}}>
        <option value=""> State</option>
        {indianStates.map((sta)=><option value={sta}>{sta}</option>)}
        </Form.Select>	
</Form.Group> : <Form.Group className="form-group flora-half-col" controlId="formBasicPassword">
<label className="product-small-heading">State {(showAddAddress == 'shipping' || addressObj.type == 'shipping') ? '*': ''}</label>
<Form.Control type="text"  value={addressObj.state} onChange={(e)=>{
 setAddressObj({
  ...addressObj,
  state :e.target.value
})
}}  />	
</Form.Group>}


<Form.Group className="form-group full-width" controlId="formBasicEmail">
<label className="product-small-heading">Landmark</label>
<Form.Control type="text"  value={addressObj.locality} onChange={(e)=>{
 setAddressObj({
  ...addressObj,
  locality :e.target.value
})
}}  />
</Form.Group>
  <Form.Group className="form-group flora-half-col btn-group-submit" controlId="form-submit">
<Button variant="primary" type='submit'  className="flora-blank-button" disabled={addLoading} style={{width:"100%"}} >
{addLoading ? "Submitting" : "Submit"}

</Button>
  </Form.Group>
</Form>
        </Modal.Body>
    </Modal>
</main>}
   </>
   
  )
}

export default Checkout