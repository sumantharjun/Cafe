import { useEffect, useState } from "react";
import axiosInstance from "@/axiosConfig";
import cookie from "js-cookie";
import Loader from "@/components/loader";
import { useRouter } from "next/router";
import Head from "next/head";
import Switch from "react-switch";
import swal from "sweetalert";
function CategoryTree({
  categories,
  Ids,
  setIds,
  setSelectedCat,
  selectedCat,
}) {
  return (
    <>
      <ul>
        {categories.map((category) => {
          let cat = category;
          if (Object.keys(category).length == 1) {
            cat = category[Object.keys(category)[0]];
          }
          return (
            <>
              <li key={cat._id}>
                <input
                  type="checkbox"
                  className="ckeckbox"
                  checked={selectedCat.includes(cat._id)}
                  onClick={() => {
                    if (selectedCat.includes(cat._id)) {
                      setSelectedCat(selectedCat.filter((cc) => cc != cat._id));
                    } else {
                      setSelectedCat([...selectedCat, cat._id]);
                    }
                  }}
                />
                <a onClick={(e) => e.preventDefault()}>{cat.category_name}</a>
                {cat.children && (
                  <div
                    className={Ids.includes(cat._id) ? "" : "showbottomlist"}
                    onClick={() => {
                      if (Ids.includes(cat._id)) {
                        setIds(Ids.filter((cc) => cc != cat._id));
                      } else {
                        setIds([...Ids, cat._id]);
                      }
                    }}
                  >
                    {!Ids.includes(cat._id) ? "-" : "+"}
                  </div>
                )}
                {cat.children && !Ids.includes(cat._id) && (
                  <CategoryTree
                    categories={Object.values(cat.children)}
                    Ids={Ids}
                    setIds={setIds}
                    selectedCat={selectedCat}
                    setSelectedCat={setSelectedCat}
                  />
                )}
              </li>
            </>
          );
        })}
        {/* <li className="category_addmore">add more</li> */}
      </ul>
    </>
  );
}

export default function Drivers(props) {
  const [Delivery, setDelivery] = useState({ FixedTimeDeliverySlots: [] });
  const [ActiveTab, setActiveTab] = useState("charges");
  const [categoryList, setCategoryList] = useState([]);
  const [Ids, setIds] = useState([]);
  const [selectedCat, setSelectedCat] = useState([]);
  const router = useRouter();
  const [permissions, setPermissions] = useState("");
  useEffect(() => {
    if (cookie.get("permissions")) {
      let per = cookie.get("permissions");
      setPermissions(JSON.parse(per));
    } else {
      router.push("/admin-login");
    }

    //  if(!JSON.parse(per).includes('viewPayoutList')){
    //    // router.push('/404')
    //  }
  }, []);

  const getAllCategories = async () => {
    axiosInstance.defaults.headers.common[
      "Authorization"
    ] = `Bearer ${cookie.get("adminToken")}`;
    const Cat = await axiosInstance.get("/admin/product_category");
    setCategoryList(Cat.data.data[0]);
  };

  const getSettings = async () => {
    let response = await axiosInstance.get("/admin/pincodeSetting/one");
    setDelivery(response.data.data);
    setSelectedCat(response.data.data.cakeMessageIds);
  };
  useEffect(() => {
    if (!cookie.get("adminToken")) {
      router.push("/admin-login");
    }
    getAllCategories();
    getSettings();
  }, []);

  const submitSetting = async () => {
    // Validate FixedTimeDelivery and MidNightDelivery disabled ranges
    const incompleteFixedTimeRanges =
      Delivery.FixedTimeDelivery_disabledRanges?.some(
        (slot) => !slot.lowerRange?.trim() || !slot.upperRange?.trim()
      );

    const invalidFixedTimeRanges =
      Delivery.FixedTimeDelivery_disabledRanges?.some(
        (slot) =>
          slot.lowerRange?.trim() &&
          slot.upperRange?.trim() &&
          new Date(slot.lowerRange) > new Date(slot.upperRange)
      );

    const incompleteMidNightRanges =
      Delivery.MidNightDelivery_disabledRanges?.some(
        (slot) => !slot.lowerRange?.trim() || !slot.upperRange?.trim()
      );

    const invalidMidNightRanges =
      Delivery.MidNightDelivery_disabledRanges?.some(
        (slot) =>
          slot.lowerRange?.trim() &&
          slot.upperRange?.trim() &&
          new Date(slot.lowerRange) > new Date(slot.upperRange)
      );

    if (incompleteFixedTimeRanges || incompleteMidNightRanges) {
      swal(
        "Error",
        "Both lower and upper range dates must be selected and cannot be empty.",
        "error"
      );
      return;
    }

    if (invalidFixedTimeRanges || invalidMidNightRanges) {
      swal(
        "Error",
        "Lower range date cannot be greater than upper range date.",
        "error"
      );
      return;
    }

    axiosInstance.defaults.headers.common[
      "Authorization"
    ] = `Bearer ${cookie.get("adminToken")}`;

    try {
      let response = await axiosInstance.post("/admin/pincodeSetting/update", {
        ...Delivery,
        cakeMessageIds: selectedCat,
      });

      if (response.status === 200) {
        swal("Settings updated");
      }
    } catch (error) {
      swal("Error", "Something went wrong!", "error");
    }
  };

  return (
    <>
      <div className="page-content">
        <div className="common-table-wrap">
          <div className="header-row flora-row-common">
            <div className="heading-left-content">
              <h1>Delivery Settings</h1>
            </div>
            <div className="heading-right-content">
              <button onClick={() => router.back()} className="fill-button">
                Back
              </button>
            </div>
          </div>
          <div className="top-navhead inner-page-navigation">
              <ul>
                {permissions.includes("addEditDeliveryCharges") && (
                  <li
                    className={
                      ActiveTab == "charges" ? "top-navhead-active" : ""
                    }
                  >
                    <a
                      onClick={(e) => {
                        e.preventDefault();
                        setActiveTab("charges");
                      }}
                    >
                      <span>Charges</span>
                    </a>
                  </li>
                )}
                {permissions.includes("setDeliverySettings") && (
                  <li
                    className={
                      ActiveTab == "FixedTimeDeliverySlots"
                        ? "top-navhead-active"
                        : ""
                    }
                  >
                    <a
                      onClick={(e) => {
                        e.preventDefault();
                        setActiveTab("FixedTimeDeliverySlots");
                      }}
                    >
                      <span>Fixed Time Delivery Slots</span>
                    </a>
                  </li>
                )}
                {/* {permissions.includes("addOccasion") && (
                  <li
                    className={
                      ActiveTab == "occasions" ? "top-navhead-active" : ""
                    }
                  >
                    <a
                      onClick={(e) => {
                        e.preventDefault();
                        setActiveTab("occasions");
                      }}
                    >
                      <span>Occasions</span>
                    </a>
                  </li>
                )} */}
                {/* {permissions.includes("addExtraDeliveryChargesToPincode") && (
                  <li
                    className={
                      ActiveTab == "extraDeliveryCharges"
                        ? "top-navhead-active"
                        : ""
                    }
                  >
                    <a
                      onClick={(e) => {
                        e.preventDefault();
                        setActiveTab("extraDeliveryCharges");
                      }}
                    >
                      <span>Extra Delivery Charges</span>
                    </a>
                  </li>
                )} */}
                {/* {permissions.includes("enableCakeOnMessage") && (
                  <li
                    className={
                      ActiveTab == "Cake Category" ? "top-navhead-active" : ""
                    }
                  >
                    <a
                      onClick={(e) => {
                        e.preventDefault();
                        setActiveTab("Cake Category");
                      }}
                    >
                      <span>Cake's Categories</span>
                    </a>
                  </li>
                )} */}
              </ul>
          </div>
          <div className="grey-form-wrp">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitSetting();
              }}
            >
              <div className="grey-heading-box">
                <div className="flora-row-common">
                  {permissions.includes("enableCakeOnMessage") &&
                    ActiveTab == "Cake Category" && (
                      <div className="grey-heading-box meta-details">
                        <h5 className="bottom-gap bold-text-color">
                          Select Categories
                        </h5>
                        <div className="flora-category-left category-page-menuItem">
                          <CategoryTree
                            categories={categoryList
                              .map((cuuu) => {
                                if (!Object.values(cuuu)[0].parent) {
                                  return Object.values(cuuu)[0];
                                }
                              })
                              .filter((cur) => cur)}
                            Ids={Ids}
                            setIds={setIds}
                            selectedCat={selectedCat}
                            setSelectedCat={setSelectedCat}
                          />
                        </div>
                        <div className="flora-category-right"></div>
                      </div>
                    )}
                  {permissions.includes("addEditDeliveryCharges") &&
                    ActiveTab == "charges" && (
                      <div className="flora-row-common delivery-setting-page delivery-setting-charge">
                        <div className="flora-half-col bottom-gap">
                          <div className="form-group">
                            <label className="bold-text-color ">COD</label>
                            <Switch
                              checked={Delivery.COD}
                              onChange={(e) => {
                                setDelivery((oldState) => {
                                  return {
                                    ...oldState,
                                    COD: e,
                                  };
                                });
                              }}
                              disabled={false}
                              height={30}
                              width={60}
                              id="normal-switch"
                            />
                          </div>
                          <div className="form-group">
                            <label className="bold-text-color ">
                              COD Charges
                            </label>
                            <input
                              type="text"
                              className="form-control"
                              value={Delivery.COD_Charges}
                              onChange={(e) => {
                                setDelivery((oldState) => {
                                  return {
                                    ...oldState,
                                    COD_Charges: e.target.value,
                                  };
                                });
                              }}
                            />
                          </div>
                        </div>
                        <div className="flora-half-col bottom-gap ">
                          <div className="form-group">
                            <label className="bold-text-color ">
                              Minimum order
                            </label>
                            <Switch
                              checked={Delivery.MOQ}
                              onChange={(e) => {
                                setDelivery((oldState) => {
                                  return {
                                    ...oldState,
                                    MOQ: e,
                                  };
                                });
                              }}
                              disabled={false}
                              height={30}
                              width={60}
                              id="normal-switch"
                            />
                          </div>
                          <div className="form-group">
                            <label className="bold-text-color ">
                              Minimum order amount
                            </label>
                            <input
                              type="text"
                              className="form-control"
                              value={Delivery.MOQ_Charges}
                              onChange={(e) => {
                                setDelivery((oldState) => {
                                  return {
                                    ...oldState,
                                    MOQ_Charges: e.target.value,
                                  };
                                });
                              }}
                            />
                          </div>
                        </div>

                        {/* <div className="flora-half-col bottom-gap ">
                          <div className="form-group">
                            <label className="bold-text-color ">Free Shipping</label>
                            <Switch checked={Delivery.Free_Shipping} onChange = {(e)=>{
                                setDelivery((oldState)=>{
                                    return {
                                        ...oldState,
                                        Free_Shipping:e
                                    }
                                })
                            }} disabled={false} height={30}
                              width={60}
                              id="normal-switch"
                            />
                            
                          </div>
                          <div className="form-group">
                            <label className="bold-text-color ">Free Shipping Above</label>
                            <input type="text" className="form-control" value={Delivery.Free_ShippingAbove} onChange={(e)=>{
                              setDelivery((oldState)=>{
                                return {
                                    ...oldState,
                                    Free_ShippingAbove:e.target.value
                                }
                            })
                            }}
                            />
                            
                          </div>
                        </div> */}

                        <div className="flora-half-col bottom-gap ">
                          <div className="form-group">
                            <label className="bold-text-color ">
                              Standard Delivery
                            </label>
                            <Switch
                              checked={Delivery.Standard_delivery}
                              onChange={(e) => {
                                setDelivery((oldState) => {
                                  return {
                                    ...oldState,
                                    Standard_delivery: e,
                                  };
                                });
                              }}
                              disabled={false}
                              height={30}
                              width={60}
                              id="normal-switch"
                            />
                          </div>
                          <div className="form-group">
                            <label className="bold-text-color ">
                              Standard Delivery Amount
                            </label>
                            <input
                              type="text"
                              className="form-control"
                              value={Delivery.Standard_delivery_price}
                              onChange={(e) => {
                                setDelivery((oldState) => {
                                  return {
                                    ...oldState,
                                    Standard_delivery_price: e.target.value,
                                  };
                                });
                              }}
                            />
                          </div>
                        </div>

                       

                        <div className="flora-half-col bottom-gap">
                          <div className="form-group">
                            <label className="bold-text-color">
                              Fixed Time Delivery
                            </label>
                            <Switch
                              checked={Delivery.FixedTimeDelivery}
                              onChange={(e) => {
                                setDelivery((oldState) => ({
                                  ...oldState,
                                  FixedTimeDelivery: e,
                                }));
                              }}
                              disabled={false}
                              height={30}
                              width={60}
                              id="fixed-time-switch"
                            />
                          </div>

                          <div className="form-group">
                            <label className="bold-text-color">
                              Fixed Time Delivery Amount
                            </label>
                            <input
                              type="text"
                              className="form-control"
                              value={Delivery.FixedTimeDelivery_price}
                              onChange={(e) => {
                                setDelivery((oldState) => ({
                                  ...oldState,
                                  FixedTimeDelivery_price: e.target.value,
                                }));
                              }}
                            />
                          </div>

                        
                        </div>

                        <div className="flora-half-col bottom-gap ">
                          {/* <div className="form-group">
                            <label className="bold-text-color ">
                              PayPal Status
                            </label>
                            <Switch
                              checked={Delivery.paypalStatus}
                              onChange={(e) => {
                                setDelivery((oldState) => {
                                  return {
                                    ...oldState,
                                    paypalStatus: e,
                                  };
                                });
                              }}
                              disabled={false}
                              height={30}
                              width={60}
                              id="normal-switch"
                            />
                          </div> */}
                          <div className="form-group">
                            <label className="bold-text-color ">
                              Sameday Delivery Date Cut-off Time
                            </label>
                            <input
                              type="time"
                              className="form-control"
                              value={Delivery.sameDayCutOffTime}
                              onChange={(e) => {
                                setDelivery((oldState) => {
                                  return {
                                    ...oldState,
                                    sameDayCutOffTime: e.target.value,
                                  };
                                });
                              }}
                            />
                          </div>
                        </div>
                        <div className="flora-half-col bottom-gap ">
                          <div className="form-group">
                            <label className="bold-text-color ">
                              Razorpay Status
                            </label>
                            <Switch
                              checked={Delivery.razorpayStatus}
                              onChange={(e) => {
                                setDelivery((oldState) => {
                                  return {
                                    ...oldState,
                                    razorpayStatus: e,
                                  };
                                });
                              }}
                              disabled={false}
                              height={30}
                              width={60}
                              id="normal-switch"
                            />
                          </div>
                          <div className="form-group">
                            <label className="bold-text-color ">
                              Nextday Delivery Date Cut-off Time
                            </label>
                            <input
                              type="time"
                              className="form-control"
                              value={Delivery.nextDayCutOffTime}
                              onChange={(e) => {
                                setDelivery((oldState) => {
                                  return {
                                    ...oldState,
                                    nextDayCutOffTime: e.target.value,
                                  };
                                });
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  {permissions.includes("setDeliverySettings") &&
                    ActiveTab == "FixedTimeDeliverySlots" && (
                      <div className="flora-one-col ">
                        <div className="form-group">
                          {/* <label className="bold-text-color ">Fixed Time Delivery Slots</label> */}
                          <h5>Fixed Time Delivery Slots</h5>
                          <div className="table-data">
                            <table
                              className="common-table grey-table-common inner-table-flora top-gap"
                              cellPadding="0"
                              cellSpacing="0"
                              width="100%"
                            >
                              <thead>
                                <tr>
                                  <th scope="col">Slot</th>
                                  <th scope="col">Same Day Cut-off Time</th>
                                  <th scope="col">Next Day Cut-off Time</th>
                                  {/* <th scope="col">
                          Max Number of Orders
                          </th> */}
                                  <th scope="col">Status</th>
                                </tr>
                              </thead>
                              <tbody>
                                {Array.isArray(
                                  Delivery.FixedTimeDeliverySlots
                                ) &&
                                  Delivery.FixedTimeDeliverySlots.map(
                                    (obj, index) => {
                                      return (
                                        <tr className="bankdetails-info">
                                          <td data-label="Slot">
                                            <input
                                              type="text"
                                              className="form-control"
                                              value={obj.slot_level}
                                              onChange={(e) => {
                                                let tempObj = { ...obj };
                                                tempObj["slot_level"] =
                                                  e.target.value;
                                                let newArr = [
                                                  ...Delivery.FixedTimeDeliverySlots,
                                                ];
                                                newArr[index] = tempObj;
                                                setDelivery({
                                                  ...Delivery,
                                                  FixedTimeDeliverySlots: [
                                                    ...newArr,
                                                  ],
                                                });
                                              }}
                                            />
                                          </td>
                                          <td data-label="Same Day Cut-off Time">
                                            <input
                                              type="time"
                                              className="form-control"
                                              value={obj.cutofTime}
                                              onChange={(e) => {
                                                let tempObj = { ...obj };
                                                tempObj["cutofTime"] =
                                                  e.target.value;
                                                let newArr = [
                                                  ...Delivery.FixedTimeDeliverySlots,
                                                ];
                                                newArr[index] = tempObj;
                                                setDelivery({
                                                  ...Delivery,
                                                  FixedTimeDeliverySlots: [
                                                    ...newArr,
                                                  ],
                                                });
                                              }}
                                            />
                                          </td>
                                          <td data-label="Next Day Cut-off Time">
                                            <input
                                              type="time"
                                              className="form-control"
                                              value={obj.nextDayCutOffTime}
                                              onChange={(e) => {
                                                let tempObj = { ...obj };
                                                tempObj["nextDayCutOffTime"] =
                                                  e.target.value;

                                                let newArr = [
                                                  ...Delivery.FixedTimeDeliverySlots,
                                                ];
                                                newArr[index] = tempObj;
                                                setDelivery({
                                                  ...Delivery,
                                                  FixedTimeDeliverySlots: [
                                                    ...newArr,
                                                  ],
                                                });
                                              }}
                                            />
                                          </td>
                                          {/* <td data-label="Max Number of Orders"><input type="text" className="form-control"  value={obj.nooforder} onChange={(e)=>{
                let tempObj={...obj};
                tempObj["nooforder"]=e.target.value;
                let newArr=[...Delivery.FixedTimeDeliverySlots];
                newArr[index]=tempObj;
               setDelivery({
                 ...Delivery,
                 FixedTimeDeliverySlots:[...newArr]
               })
             }}/></td> */}
                                          <td data-label="Action">
                                            <Switch
                                              checked={obj.status}
                                              onChange={(e) => {
                                                let tempObj = { ...obj };
                                                tempObj["status"] = e;
                                                let newArr = [
                                                  ...Delivery.FixedTimeDeliverySlots,
                                                ];
                                                newArr[index] = tempObj;
                                                setDelivery({
                                                  ...Delivery,
                                                  FixedTimeDeliverySlots: [
                                                    ...newArr,
                                                  ],
                                                });
                                              }}
                                              disabled={false}
                                              height={30}
                                              width={60}
                                              id="normal-switch"
                                            />
                                          </td>
                                        </tr>
                                      );
                                    }
                                  )}
                              </tbody>
                            </table>
                            <button
                              className="fill-button flora-btn-inline top-gap blank-button"
                              type="button"
                              onClick={() => {
                                if (
                                  Array.isArray(
                                    Delivery?.FixedTimeDeliverySlots
                                  )
                                ) {
                                  setDelivery({
                                    ...Delivery,
                                    FixedTimeDeliverySlots: [
                                      ...Delivery.FixedTimeDeliverySlots,
                                      {
                                        slot_level: "",
                                        cutofTime: "",
                                        nooforder: "",
                                        status: true,
                                      },
                                    ],
                                  });
                                } else {
                                  setDelivery({
                                    ...Delivery,
                                    FixedTimeDeliverySlots: [
                                      {
                                        slot_level: "",
                                        cutofTime: "",
                                        nooforder: "",
                                        status: true,
                                      },
                                    ],
                                  });
                                }
                              }}
                            >
                              {" "}
                              Add More
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  {permissions.includes("addOccasion") &&
                    ActiveTab == "occasions" && (
                      <div className="flora-one-col ">
                        <div className="form-group">
                          <h5>Occasions</h5>
                          <div className="table-data">
                            <table
                              className="common-table grey-table-common inner-table-flora top-gap"
                              cellPadding="0"
                              cellSpacing="0"
                              width="100%"
                            >
                              <thead>
                                <tr>
                                  <th scope="col">Name</th>
                                  <th scope="col">Status</th>
                                </tr>
                              </thead>
                              <tbody>
                                {Array.isArray(Delivery?.occasion) &&
                                  Delivery.occasion.map((obj, index) => {
                                    return (
                                      <tr className="bankdetails-info">
                                        <td data-label="Name">
                                          <input
                                            type="text"
                                            className="form-control"
                                            value={obj.name}
                                            onChange={(e) => {
                                              let tempObj = { ...obj };
                                              tempObj["name"] = e.target.value;
                                              let newArr = [
                                                ...Delivery.occasion,
                                              ];
                                              newArr[index] = tempObj;
                                              setDelivery({
                                                ...Delivery,
                                                occasion: [...newArr],
                                              });
                                            }}
                                          />
                                        </td>
                                        <td data-label="Status">
                                          <Switch
                                            checked={obj.status}
                                            onChange={(e) => {
                                              let tempObj = { ...obj };
                                              tempObj["status"] = e;
                                              let newArr = [
                                                ...Delivery.occasion,
                                              ];
                                              newArr[index] = tempObj;
                                              setDelivery({
                                                ...Delivery,
                                                occasion: [...newArr],
                                              });
                                            }}
                                            disabled={false}
                                            height={30}
                                            width={60}
                                            id="normal-switch"
                                          />
                                        </td>
                                      </tr>
                                    );
                                  })}
                              </tbody>
                            </table>
                            <button
                              className="fill-button flora-btn-inline top-gap blank-button"
                              type="button"
                              onClick={() => {
                                if (Array.isArray(Delivery?.occasion)) {
                                  setDelivery({
                                    ...Delivery,
                                    occasion: [
                                      ...Delivery.occasion,
                                      {
                                        name: "",
                                        status: true,
                                      },
                                    ],
                                  });
                                } else {
                                  setDelivery({
                                    ...Delivery,
                                    occasion: [
                                      {
                                        name: "",
                                        status: true,
                                      },
                                    ],
                                  });
                                }
                              }}
                            >
                              {" "}
                              Add More
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  {permissions.includes("addExtraDeliveryChargesToPincode") &&
                    ActiveTab == "extraDeliveryCharges" && (
                      <div className="flora-one-col ">
                        <div className="form-group">
                          <h5>
                            Extra Delivery Charges (
                            {Delivery?.extraDeliveryCharges.length})
                          </h5>
                          <div className="table-data">
                            <table
                              className="common-table grey-table-common inner-table-flora top-gap"
                              cellPadding="0"
                              cellSpacing="0"
                              width="100%"
                            >
                              <thead>
                                <tr>
                                  <th scope="col">Pincode</th>
                                  <th scope="col">Amount</th>
                                  {permissions.includes(
                                    "removeExtraDeliveryChargesFromPincode"
                                  ) && <th scope="col">Status</th>}
                                  {permissions.includes(
                                    "removeExtraDeliveryChargesFromPincode"
                                  ) && <th scope="col">Action</th>}
                                </tr>
                              </thead>
                              <tbody>
                                {Array.isArray(
                                  Delivery?.extraDeliveryCharges
                                ) &&
                                  Delivery.extraDeliveryCharges.map(
                                    (obj, index) => {
                                      return (
                                        <tr className="bankdetails-info">
                                          <td data-label="Pincode">
                                            <input
                                              type="number"
                                              className="form-control"
                                              value={obj.pincode}
                                              onChange={(e) => {
                                                let tempObj = { ...obj };
                                                tempObj["pincode"] =
                                                  e.target.value;
                                                let newArr = [
                                                  ...Delivery.extraDeliveryCharges,
                                                ];
                                                newArr[index] = tempObj;
                                                setDelivery({
                                                  ...Delivery,
                                                  extraDeliveryCharges: [
                                                    ...newArr,
                                                  ],
                                                });
                                              }}
                                            />
                                          </td>
                                          <td data-label="Amount">
                                            <input
                                              type="number"
                                              className="form-control"
                                              value={obj.amount}
                                              onChange={(e) => {
                                                let tempObj = { ...obj };
                                                tempObj["amount"] =
                                                  e.target.value;
                                                let newArr = [
                                                  ...Delivery.extraDeliveryCharges,
                                                ];
                                                newArr[index] = tempObj;
                                                setDelivery({
                                                  ...Delivery,
                                                  extraDeliveryCharges: [
                                                    ...newArr,
                                                  ],
                                                });
                                              }}
                                            />
                                          </td>
                                          {permissions.includes(
                                            "removeExtraDeliveryChargesFromPincode"
                                          ) && (
                                            <td data-label="Status">
                                              <Switch
                                                checked={obj.status}
                                                onChange={(e) => {
                                                  let tempObj = { ...obj };
                                                  tempObj["status"] = e;
                                                  let newArr = [
                                                    ...Delivery.extraDeliveryCharges,
                                                  ];
                                                  newArr[index] = tempObj;
                                                  setDelivery({
                                                    ...Delivery,
                                                    extraDeliveryCharges: [
                                                      ...newArr,
                                                    ],
                                                  });
                                                }}
                                                disabled={false}
                                                height={30}
                                                width={60}
                                                id="normal-switch"
                                              />
                                            </td>
                                          )}
                                          {permissions.includes(
                                            "removeExtraDeliveryChargesFromPincode"
                                          ) && (
                                            <td data-label="Status">
                                              <button
                                                className="delete-icon"
                                                type="button"
                                                onClick={() => {
                                                  let newArr = [
                                                    ...Delivery.extraDeliveryCharges,
                                                  ];
                                                  newArr.splice(index, 1);
                                                  setDelivery({
                                                    ...Delivery,
                                                    extraDeliveryCharges: [
                                                      ...newArr,
                                                    ],
                                                  });
                                                }}
                                              >
                                                <i class="fa-solid fa-trash"></i>
                                              </button>
                                            </td>
                                          )}
                                        </tr>
                                      );
                                    }
                                  )}
                              </tbody>
                            </table>

                            <button
                              className=" flora-btn-inline top-gap blank-button "
                              type="button"
                              onClick={() => {
                                if (
                                  Array.isArray(Delivery?.extraDeliveryCharges)
                                ) {
                                  setDelivery({
                                    ...Delivery,
                                    extraDeliveryCharges: [
                                      ...Delivery.extraDeliveryCharges,
                                      {
                                        name: "",
                                        status: true,
                                      },
                                    ],
                                  });
                                } else {
                                  setDelivery({
                                    ...Delivery,
                                    extraDeliveryCharges: [
                                      {
                                        name: "",
                                        status: true,
                                      },
                                    ],
                                  });
                                }
                              }}
                            >
                              {" "}
                              Add More
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                </div>
              </div>

              <button className="fill-button" type="submit">
                Submit
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
