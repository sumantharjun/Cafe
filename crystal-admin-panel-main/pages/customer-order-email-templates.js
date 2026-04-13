import React, { useEffect, useState } from "react";
import axios from "axios";
import url from "@/config";

const SAMPLE_VALUES = {
  Customer_Name: "Amit",
  Order_Id: "ORD123456",
  Order_Delivery_Date: "2nd July 2025",
  Delivery_Method: "Courier",
  Order_Amount: "₹2,500"
};

const templateKeys = {
  ORDER_PLACED: "order place mail to user", // your exact template_name in DB
  COURIER_CONFIRM: "order with courier items confirmation mail to user"
};

function OrderConfirmationEmails() {
  const [templates, setTemplates] = useState({});
  const [form, setForm] = useState({});
  const [preview, setPreview] = useState({});
  const [allowedVariables, setAllowedVariables] = useState({});

  useEffect(() => {
    fetchTemplates();
  }, []);

  const extractVariables = (text) => {
    const matches = text.match(/##[A-Za-z0-9_]+##/g);
    return matches ? Array.from(new Set(matches)) : [];
  };

  const fetchTemplates = async () => {
  const keys = [templateKeys.ORDER_PLACED, templateKeys.COURIER_CONFIRM];

  try {
    const newForm = {};
    const newAllowed = {};

    for (let key of keys) {
      const res = await axios.post(`${url}/api/emailTemp/one`, {
        template_name: key,
      });

      if (res.data?.code === 1) {
        const t = res.data.data;
        newForm[key] = t;
        newAllowed[key] = Array.from(
          new Set([
            ...extractVariables(t.email_subject),
            ...extractVariables(t.email_text),
          ])
        );
      } else {
        console.warn(`Template not found for ${key}`);
      }
    }

    setForm(newForm);
    setTemplates(newForm);
    setAllowedVariables(newAllowed);
  } catch (err) {
    console.error("Error fetching templates", err);
  }
};


  const handleChange = (templateKey, field, value) => {
    setForm(prev => ({
      ...prev,
      [templateKey]: {
        ...prev[templateKey],
        [field]: value
      }
    }));
  };

 const handlePreview = (templateKey) => {
  const t = form[templateKey];
  const replaceVars = (text) => {
    return text.replace(/##([A-Za-z0-9_]+)##/g, (match, key) => {
      return `<span style="color:blue; font-weight:bold">${match}</span>`;
    });
  };

  setPreview(prev => ({
    ...prev,
    [templateKey]: {
      subject: replaceVars(t.email_subject),
      body: replaceVars(t.email_text)
    }
  }));
};



  const handleUpdate = async (templateKey) => {
    const t = form[templateKey];
    const submittedVars = [
      ...extractVariables(t.email_subject),
      ...extractVariables(t.email_text)
    ];
    const isSubset = submittedVars.every(v => allowedVariables[templateKey]?.includes(v));

    if (!isSubset) {
      alert(`Invalid variable(s) used. Allowed: ${allowedVariables[templateKey].join(", ")}`);
      return;
    }

    try {
      const res = await axios.post(`${url}/api/emailTemp/update`, t);
      if (res.data?.code === 1) {
        alert("Template updated");
      } else {
        alert("Failed to update");
      }
    } catch (err) {
      console.error("Update failed", err);
      alert("Error occurred while updating");
    }
  };

  const renderTemplateEditor = (templateKey, label) => {
    const t = form[templateKey];
    console.log("temp--", t)
    if (!t) return null;

    return (
      <div className="order-email-wrap  border p-4 rounded mb-6 bg-white shadow ">
    
        <div className="email-row flora-row-common">
<div className="email-left-section flora-half-col">

<h4 className="text-lg font-semibold mb-4">{label}</h4>
        <div className="mb-3 CO-field flora-row-common">
          <div className="CO-field-label">
            <label className="block text-sm font-medium mb-1">Subject</label>
          </div>
          <div className="CO-field-right">
          <input
            type="text"
            value={t.email_subject}
            onChange={(e) => handleChange(templateKey, "email_subject", e.target.value)}
            className="w-full border p-2"
          /></div>
        </div>

        <div className="mb-3 CO-field flora-row-common">
          <div className="CO-field-label">
            <label className="block text-sm font-medium mb-1">Email Body (HTML)</label>
          </div>
          <div className="CO-field-right">
          <textarea
            value={t.email_text}
            onChange={(e) => handleChange(templateKey, "email_text", e.target.value)}
            className="w-full border p-2 h-[160px]"
          /></div>
        </div>
<div className="mb-3 CO-field flora-row-common">
  <div className="CO-field-label">
    <label className="block text-sm font-medium mb-1">Banner Hyperlink (click opens this link)</label>
  </div>
  <div className="CO-field-right">
  <input
    type="text"
    value={t.bannerLink || ""}
    onChange={(e) => handleChange(templateKey, "bannerLink", e.target.value)}
    className="w-full border p-2"
    placeholder="https://yourwebsite.com/sale-page"
  /></div>
</div>

<div className="mb-3 CO-field flora-row-common">
  <div className="CO-field-label">
    <label className="block text-sm font-medium mb-1">Custom Banner Image URL (optional)</label>
  </div>
  <div className="CO-field-right">
    <div className="CO-field-banner-row flora-row-common">
      <div className="CO-field-banner-left">
        <input
      type="text"
      value={t.bannerUrl || ""}
      onChange={(e) => handleChange(templateKey, "bannerUrl", e.target.value)}
      className="w-full border p-2"
      placeholder="https://yourcdn.com/banner.jpg"
    />
      </div>
      <div className="CO-field-banner-right">
        {t.bannerUrl && (
          <div className="">
            <a
              href={t.bannerLink || "#"}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block"
            >
              <img
                src={t.bannerUrl}
                alt="Banner Preview"
                className="max-h-[120px] rounded border"
              />
            </a>
          </div>
        )}
      </div>
        
    </div>
  </div>

</div>



        <div className="text-sm text-gray-500 mb-3">
          Allowed variables:{" "}
          <span className="font-mono">{allowedVariables[templateKey]?.join(", ")}</span>
        </div>

        <div className="flex gap-2 button-row">
          <button
            onClick={() => handlePreview(templateKey)}
            className="blank-button"
          >
            Preview
          </button>
          <button
            onClick={() => handleUpdate(templateKey)}
            className="fill-button"
          >
            Save Changes
          </button>
        </div>
</div>
<div className="email-right-section flora-half-col">
  <h4 class="text-lg font-semibold mb-4">Preview</h4>
        {preview[templateKey] && (
          <div className="">
          
            <p><strong>Preview Subject:</strong> {preview[templateKey].subject}</p>
            <div
              className="border p-3 mt-2 bg-gray-50"
              dangerouslySetInnerHTML={{ __html: preview[templateKey].body }}
            />
          </div>
        )}
        </div>
      </div>
      </div>
    );
  };

  return (
    <div className="page-content">
      <div className="email-order-page">
        <h2 className="text-2xl font-bold mb-6">Order Confirmation Email Templates</h2>
        {renderTemplateEditor(templateKeys.ORDER_PLACED, "order place mail to user")}
        {renderTemplateEditor(templateKeys.COURIER_CONFIRM, "order with courier items confirmation mail to user")}
      </div>
    </div>
  );
}

export default OrderConfirmationEmails;