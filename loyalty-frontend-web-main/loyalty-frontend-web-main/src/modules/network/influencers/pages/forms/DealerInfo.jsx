// BasicInfo.jsx
import { useState } from "react";
import { useFormContext } from "react-hook-form";
import { FormInput } from "../../../../../components/forms";
import { fetchDealerInfo } from "./../../../../../reactQuery/services/influencers/influencersApi"
import { Button } from "../../../../../components/ui/button"; 
import { toast } from "react-toastify";


export default function DealerInfo() {
  const {
    register,
    setValue,
    getValues,
    setError,
    clearErrors,
    formState: { errors },
  } = useFormContext();

  const [loading, setLoading] = useState(false);
  const [dealerDetails, setDealerDetails] = useState(null)

  const handleFetchDealer = async () => {
    const dealerCode = (getValues("dealer_code") || "").toString().trim();

   
  clearErrors(["dealer_code", "dealer_name", "dealer_mobile"]);
  
  if (!dealerCode) {
    setError("dealer_code", { type: "manual", message: "Please enter dealer code" });
    return;
  }
  
  setLoading(true);
  try {
    const res = await fetchDealerInfo(dealerCode); 
    console.log(res);
    toast.success("Dealer details fetched");
    setValue("dealer_id", res?.dealer?.id);
    setDealerDetails(res?.dealer)
      
    
      const payload = res?.dealer ?? res;
      const dealerName = payload?.dealer_name  ?? "";
      const dealerMobile = payload?.dealer_mobile ?? "";

      if (!dealerName && !dealerMobile) {
        
      } else {
     
      
        clearErrors(["dealer_code"]);
      }
    } catch (err) {
      const message = err?.response?.data?.message || err?.message || "Failed to fetch dealer";
      setError("dealer_code", { type: "server", message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 ">
  
<div className="relative">
  {/* <label className="text-xs font-medium mb-1 block">Dealer Code </label> */}

  <div className="flex">
    <input
      {...register("dealer_code")}
      name="dealer_code"
      className="flex-1 rounded-l border p-2"
      placeholder="Enter dealer code"
      onBlur={handleFetchDealer} 
    />

    <button
      type="button"
      onClick={handleFetchDealer}
      disabled={loading}
      className="rounded-r bg-indigo-600 text-white px-3 py-2 text-sm disabled:opacity-60"
    >
      {loading ? "Fetching…" : "Fetch"}
    </button>
  </div>

  {errors?.dealer_code && <p className="text-xs text-red-500 mt-1">{errors.dealer_code.message}</p>}
</div>


      <div>
        <div>Dealer Name</div>
        <div>{dealerDetails?.dealer_name}</div>
        {/* <FormInput
          label="Dealer Name"
          name="dealer_name"
          register={register}
          error={errors.dealer_name}
          // required
        /> */}
      </div>

      <div>
        <div>Dealer Mobile</div>
        <div>{dealerDetails?.dealer_mobile}</div>
        {/* <FormInput
          label="Dealer Mobile Number"
          name="dealer_mobile"
          type="text"
          maxlength="12"
          // setValue={}
          register={register}
          error={errors.dealer_mobile}
          // required
        /> */}
      </div>


      <div />
    </div>
  );
}
