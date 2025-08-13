// import React, { useEffect, useMemo, useState } from "react";

// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { Button } from "@/components/ui/button";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// // import { usealert } from "@/hooks/use-alert";
// import { useForm, Controller } from "react-hook-form";
// import { Progress } from "@/components/ui/progress";
// import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

// // Simple dynamic schema type
// type FieldType = "text" | "number" | "select" | "checkbox";
// interface FieldSchema {
//   name: string;
//   label: string;
//   type: FieldType;
//   placeholder?: string;
//   required?: boolean;
//   pattern?: string; // regex string or alias (e.g., "PAN")
//   maxLength?: number;
//   options?: { label: string; value: string }[];
//   readOnly?: boolean;
// }

// const PAN_REGEX = /^[A-Za-z]{5}[0-9]{4}[A-Za-z]{1}$/;

// const scrapedJSONSchema: FieldSchema[] = [
//   {
//     name: "pan",
//     label: "PAN",
//     type: "text",
//     required: true,
//     placeholder: "ABCDE1234F",
//     pattern: "PAN",
//     maxLength: 10,
//   },
//   {
//     name: "pincode",
//     label: "PIN Code",
//     type: "text",
//     required: true,
//     placeholder: "6-digit PIN",
//     maxLength: 6,
//   },
//   {
//     name: "city",
//     label: "City / District",
//     type: "select",
//     required: true,
//     options: [],
//   },
//   {
//     name: "state",
//     label: "State",
//     type: "text",
//     required: true,
//     readOnly: true,
//   },
// ];

// const UdyamForm: React.FC = () => {
//   // const { alert } = usealert();
//   const [step, setStep] = useState<1 | 2>(1);

//   // Step 1 local state (sample prefill and OTP simulation)
//   const [aadhaar, setAadhaar] = useState("999988887777");
//   const [entrepreneur, setEntrepreneur] = useState("RAHUL SHARMA");
//   const [agreeAadhaar, setAgreeAadhaar] = useState(true);
//   const [aadhaarOtpSent, setAadhaarOtpSent] = useState(false);
//   const [aadhaarOtp, setAadhaarOtp] = useState("");
//   const [isAadhaarVerified, setIsAadhaarVerified] = useState(false);

//   // Step 2 form
//   const {
//     register,
//     handleSubmit,
//     setValue,
//     control,
//     formState: { errors },
//     watch,
//   } = useForm<Record<string, any>>({
//     defaultValues: {
//       pan: "ABCDE1234F",
//       pincode: "110001",
//       city: "",
//       state: "",
//     },
//   });

//   const pan = watch("pan");
//   const pincode = watch("pincode");
//   const [cityOptions, setCityOptions] = useState<
//     { label: string; value: string }[]
//   >([]);
//   const [panOtpSent, setPanOtpSent] = useState(false);
//   const [panOtp, setPanOtp] = useState("");
//   const [isPanVerified, setIsPanVerified] = useState(false);
//   const [submitted, setSubmitted] = useState(false);

//   // Debounced PIN to city/state auto-fill via Postal Pincode API
//   useEffect(() => {
//     const controller = new AbortController();
//     const pin = (pincode || "").trim();

//     if (/^\d{6}$/.test(pin)) {
//       const t = setTimeout(async () => {
//         try {
//           const res = await fetch(
//             `https://api.postalpincode.in/pincode/${pin}`,
//             {
//               signal: controller.signal,
//             }
//           );
//           const data = await res.json();
//           if (Array.isArray(data) && data[0]?.Status === "Success") {
//             const offices = data[0].PostOffice || [];
//             const state: string = offices[0]?.State || "";
//             const districts = Array.from(
//               new Set(offices.map((o: any) => o.District).filter(Boolean))
//             ) as string[];
//             const options = districts.map((d) => ({
//               label: d,
//               value: d,
//             }));
//             setCityOptions(options);
//             if (state) setValue("state", state, { shouldValidate: true });
//             if (options.length === 1)
//               setValue("city", options[0].value, { shouldValidate: true });
//           } else {
//             setCityOptions([]);
//           }
//         } catch (e) {
//           setCityOptions([]);
//         }
//       }, 400);
//       return () => clearTimeout(t);
//     } else {
//       setCityOptions([]);
//       setValue("state", "");
//       setValue("city", "");
//     }

//     return () => controller.abort();
//   }, [pincode, setValue]);

//   const onSubmitStep2 = (values: Record<string, any>) => {
//     console.log("Udyam Step 2 Submit", values);
//     setSubmitted(true);
//     alert({
//       title: "Submitted",
//       description: "Your details have been captured.",
//     });
//   };

//   const progressValue = useMemo(() => (step === 1 ? 50 : 100), [step]);

//   const renderField = (field: FieldSchema) => {
//     const commonProps = {
//       id: field.name,
//       placeholder: field.placeholder,
//       ...register(field.name, {
//         required: field.required ? `${field.label} is required` : false,
//         maxLength: field.maxLength,
//         pattern:
//           field.pattern === "PAN"
//             ? { value: PAN_REGEX, message: "Invalid PAN format" }
//             : field.pattern
//             ? { value: new RegExp(field.pattern), message: "Invalid format" }
//             : undefined,
//       }),
//     } as any;

//     return (
//       <div key={field.name} className="space-y-2">
//         <Label htmlFor={field.name}>{field.label}</Label>
//         {field.type === "text" || field.type === "number" ? (
//           <>
//             <Input
//               type={field.type}
//               {...commonProps}
//               readOnly={field.readOnly}
//             />
//             {field.name === "pan" && (
//               <div className="mt-2 space-y-2">
//                 <div className="flex flex-col sm:flex-row gap-2 sm:items-end">
//                   <Button
//                     type="button"
//                     className="btn-secondary"
//                     disabled={!PAN_REGEX.test(pan || "")}
//                     onClick={() => {
//                       if (!PAN_REGEX.test(pan || "")) {
//                         alert({
//                           title: "Invalid PAN",
//                           description: "Enter PAN in format ABCDE1234F.",
//                         });
//                         return;
//                       }
//                       setPanOtpSent(true);
//                       alert({
//                         title: "PAN OTP sent",
//                         description: "Sample OTP: 654321",
//                       });
//                     }}
//                   >
//                     Send PAN OTP
//                   </Button>

//                   {panOtpSent && (
//                     <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
//                       <div className="space-y-1">
//                         <Label htmlFor="pan-otp">Enter PAN OTP</Label>
//                         <Input
//                           id="pan-otp"
//                           inputMode="numeric"
//                           maxLength={6}
//                           value={panOtp}
//                           onChange={(e: any) =>
//                             setPanOtp(e.target.value.replace(/[^0-9]/g, ""))
//                           }
//                           placeholder="6-digit OTP"
//                         />
//                         <p className="text-xs text-muted-foreground">
//                           Sample OTP: 654321
//                         </p>
//                       </div>
//                       <div className="sm:self-end">
//                         <Button
//                           type="button"
//                           onClick={() => {
//                             if (panOtp === "654321") {
//                               setIsPanVerified(true);
//                               alert({
//                                 title: "PAN verified",
//                                 description: "You can submit the form now.",
//                               });
//                             } else {
//                               alert({
//                                 title: "Invalid OTP",
//                                 description:
//                                   "Please enter the sample PAN OTP shown.",
//                               });
//                             }
//                           }}
//                         >
//                           Verify PAN OTP
//                         </Button>
//                       </div>
//                     </div>
//                   )}
//                 </div>
//                 {isPanVerified ? (
//                   <p className="text-xs text-muted-foreground">
//                     PAN verification completed.
//                   </p>
//                 ) : null}
//               </div>
//             )}
//           </>
//         ) : null}

//         {field.type === "select" ? (
//           <Controller
//             control={control}
//             name={field.name}
//             rules={{
//               required: field.required ? `${field.label} is required` : false,
//             }}
//             render={({ field: ctrl }) => (
//               <Select value={ctrl.value} onValueChange={ctrl.onChange}>
//                 <SelectTrigger>
//                   <SelectValue
//                     placeholder={field.placeholder || `Select ${field.label}`}
//                   />
//                 </SelectTrigger>
//                 <SelectContent className="z-50 bg-popover border border-border">
//                   {(field.options && field.options.length
//                     ? field.options
//                     : cityOptions
//                   ).map((opt) => (
//                     <SelectItem key={opt.value} value={opt.value}>
//                       {opt.label}
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//             )}
//           />
//         ) : null}

//         {errors[field.name] ? (
//           <p className="text-sm text-destructive-foreground/80">
//             {(errors as any)[field.name]?.message || "This field is required"}
//           </p>
//         ) : null}
//       </div>
//     );
//   };

//   return (
//     <>
//       <div className="p-4">
//         <title>Udyam Registration Form | Responsive JSON Form</title>
//         <meta
//           name="description"
//           content="Mobile-first Udyam form replica with dynamic JSON schema, live PAN validation, and PIN to city/state autofill."
//         />
//         <link
//           rel="canonical"
//           href={
//             typeof window !== "undefined"
//               ? window.location.href
//               : "https://example.com/udyam"
//           }
//         />
//       </div>
//       <main className="min-h-screen bg-gradient-to-b from-primary/5 to-background">
//         <section className="container py-8 sm:py-12">
//           <header className="mb-6 sm:mb-8">
//             <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-primary">
//               Udyam Registration Form
//             </h1>
//             <p className="text-muted-foreground mt-2">
//               Step-by-step, fully responsive, and validated in real-time.
//             </p>
//           </header>

//           <div className="mb-6">
//             <Progress value={progressValue} className="h-2" />
//             <div className="flex justify-between text-xs text-muted-foreground mt-2">
//               <span>Step 1: Aadhaar Verification</span>
//               <span>Step 2: Business Details</span>
//             </div>
//           </div>

//           {step === 1 && (
//             <Card className="shadow-sm">
//               <CardHeader className="bg-secondary/60 border-b rounded-t-lg">
//                 <CardTitle>Aadhaar Verification with OTP</CardTitle>
//               </CardHeader>
//               <CardContent className="space-y-5">
//                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
//                   <div className="space-y-2">
//                     <Label htmlFor="aadhaar">1. Aadhaar Number</Label>
//                     <Input
//                       id="aadhaar"
//                       inputMode="numeric"
//                       maxLength={12}
//                       value={aadhaar}
//                       onChange={(e) =>
//                         setAadhaar(e.target.value.replace(/[^0-9]/g, ""))
//                       }
//                       placeholder="Enter Aadhaar number"
//                     />
//                     <p className="text-xs text-muted-foreground">
//                       Sample: 999988887777
//                     </p>
//                   </div>
//                   <div className="space-y-2">
//                     <Label htmlFor="entrepreneur">
//                       2. Name of Entrepreneur
//                     </Label>
//                     <Input
//                       id="entrepreneur"
//                       maxLength={100}
//                       value={entrepreneur}
//                       onChange={(e) => setEntrepreneur(e.target.value)}
//                       placeholder="Enter name as per Aadhaar"
//                     />
//                     <p className="text-xs text-muted-foreground">
//                       Sample: RAHUL SHARMA
//                     </p>
//                   </div>
//                 </div>

//                 <div className="flex items-start gap-2 text-sm">
//                   <input
//                     id="agreeAadhaar"
//                     type="checkbox"
//                     className="mt-1"
//                     checked={agreeAadhaar}
//                     onChange={(e) => setAgreeAadhaar(e.target.checked)}
//                   />
//                   <Label htmlFor="agreeAadhaar" className="font-normal">
//                     I consent to use my Aadhaar for Udyam Registration. My
//                     Aadhaar data will not be stored or shared.
//                   </Label>
//                 </div>

//                 <article className="text-sm text-muted-foreground">
//                   <ul className="list-disc pl-5 space-y-1">
//                     <li>
//                       Aadhaar number shall be required for Udyam Registration.
//                     </li>
//                     <li>
//                       The Aadhaar number shall be of the proprietor in case of
//                       proprietorship, of the managing partner in case of
//                       partnership, and of the Karta in case of HUF.
//                     </li>
//                     <li>
//                       For Company/LLP/Cooperative/Society/Trust, the
//                       organisation or its authorised signatory shall provide
//                       GSTIN (as applicable) and PAN along with Aadhaar number.
//                     </li>
//                   </ul>
//                 </article>

//                 <div className="flex flex-col sm:flex-row sm:items-end gap-3">
//                   <Button
//                     type="button"
//                     className="btn-secondary"
//                     onClick={() => {
//                       if (
//                         !aadhaar ||
//                         aadhaar.length !== 12 ||
//                         !entrepreneur ||
//                         !agreeAadhaar
//                       ) {
//                         alert({
//                           title: "Check details",
//                           description:
//                             "Enter valid Aadhaar, name and accept the declaration.",
//                         });
//                         return;
//                       }
//                       setAadhaarOtpSent(true);
//                       alert({
//                         title: "OTP sent",
//                         description: "Sample OTP: 123456",
//                       });
//                     }}
//                   >
//                     Send OTP
//                   </Button>

//                   {aadhaarOtpSent && (
//                     <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
//                       <div className="space-y-1">
//                         <Label htmlFor="aadhaar-otp">Enter OTP</Label>
//                         <Input
//                           id="aadhaar-otp"
//                           inputMode="numeric"
//                           maxLength={6}
//                           value={aadhaarOtp}
//                           onChange={(e) =>
//                             setAadhaarOtp(e.target.value.replace(/[^0-9]/g, ""))
//                           }
//                           placeholder="6-digit OTP"
//                         />
//                         <p className="text-xs text-muted-foreground">
//                           Sample OTP: 123456
//                         </p>
//                       </div>
//                       <div className="sm:self-end">
//                         <Button
//                           type="button"
//                           onClick={() => {
//                             if (aadhaarOtp === "123456") {
//                               setIsAadhaarVerified(true);
//                               alert({
//                                 title: "Aadhaar verified",
//                                 description: "Proceeding to Step 2.",
//                               });
//                               setStep(2);
//                             } else {
//                               alert({
//                                 title: "Invalid OTP",
//                                 description:
//                                   "Please enter the sample OTP shown.",
//                               });
//                             }
//                           }}
//                         >
//                           Verify OTP & Continue
//                         </Button>
//                       </div>
//                     </div>
//                   )}
//                 </div>

//                 <aside className="text-xs text-muted-foreground">
//                   Activities (NIC codes) not covered under MSMED Act, 2006 for
//                   Udyam Registration.
//                 </aside>
//               </CardContent>
//             </Card>
//           )}

//           {step === 2 && (
//             <Card className="shadow-sm">
//               <CardHeader className="bg-secondary/60 border-b rounded-t-lg">
//                 <CardTitle>Business Details</CardTitle>
//               </CardHeader>
//               <CardContent>
//                 {submitted && (
//                   <Alert className="mb-4">
//                     <AlertTitle>Form submitted</AlertTitle>
//                     <AlertDescription>
//                       Your sample details have been recorded locally for demo.
//                       No data is sent anywhere.
//                     </AlertDescription>
//                   </Alert>
//                 )}
//                 <form
//                   onSubmit={handleSubmit(onSubmitStep2)}
//                   className="space-y-6"
//                 >
//                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
//                     {scrapedJSONSchema.map((f) => renderField(f))}
//                   </div>
//                   <div className="flex items-center gap-3">
//                     <Button type="submit">Submit</Button>
//                     <Button
//                       type="button"
//                       className="btn-secondary"
//                       onClick={() => setStep(1)}
//                     >
//                       Back
//                     </Button>
//                   </div>
//                 </form>
//               </CardContent>
//             </Card>
//           )}
//         </section>
//       </main>
//     </>
//   );
// };

// export default UdyamForm;
import { useState } from "react";
import { ProgressTracker } from "./ProgressTracker";
import { Step1AadhaarForm } from "./forms/Step1AadhaarForm";
import { Step2PANForm } from "./forms/Step2PANForm";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, FileText, Globe } from "lucide-react";

const REGISTRATION_STEPS = ["Aadhaar Verification", "PAN & Details"];

export const UdyamRegistration = () => {
  const [currentStep, setCurrentStep] = useState(1);

  const handleNextStep = () => {
    if (currentStep < REGISTRATION_STEPS.length) {
      setCurrentStep(currentStep + 1);
    } else {
      // Registration complete
      setCurrentStep(3); // Success state
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1:
        return <Step1AadhaarForm onNext={handleNextStep} />;
      case 2:
        return <Step2PANForm onNext={handleNextStep} onBack={handlePrevStep} />;
      case 3:
        return <RegistrationComplete />;
      default:
        return <Step1AadhaarForm onNext={handleNextStep} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
            <div className="flex items-center space-x-3 sm:space-x-4">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
                <FileText className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg sm:text-2xl font-bold text-gray-900 truncate">
                  Udyam Registration Portal
                </h1>
                <p className="text-xs sm:text-sm text-gray-600">
                  Ministry of Micro, Small & Medium Enterprises
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2 text-xs sm:text-sm text-gray-600 self-start sm:self-auto">
              <Globe className="w-3 h-3 sm:w-4 sm:h-4" />
              <span>Government of India</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Hero Section */}
        <div className="text-center mb-6 sm:mb-8">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-3 sm:mb-4 px-2">
            New Udyam Registration
          </h2>
          <p className="text-base sm:text-lg text-gray-600 max-w-2xl mx-auto px-4">
            Register your Micro, Small or Medium Enterprise (MSME) online.
            Complete the simple 2-step verification process to get your Udyam
            Certificate.
          </p>
        </div>

        {/* Progress Tracker */}
        {currentStep <= REGISTRATION_STEPS.length && (
          <ProgressTracker
            currentStep={currentStep}
            steps={REGISTRATION_STEPS}
          />
        )}

        {/* Form Steps */}
        <div className="mt-6 sm:mt-8 px-2 sm:px-0">{renderCurrentStep()}</div>

        {/* Developer Link */}

        {/* Footer Information */}
        <div className="mt-8 sm:mt-12 max-w-4xl mx-auto px-2 sm:px-0">
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 text-center">
            <div className="p-4 sm:p-6 bg-white rounded-lg shadow-sm">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
                <FileText className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
              </div>
              <h3 className="font-semibold mb-2 text-sm sm:text-base">
                Free Registration
              </h3>
              <p className="text-xs sm:text-sm text-gray-600">
                Udyam registration is completely free of cost. No fees required.
              </p>
            </div>
            <div className="p-4 sm:p-6 bg-white rounded-lg shadow-sm">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
                <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6 text-green-600" />
              </div>
              <h3 className="font-semibold mb-2 text-sm sm:text-base">
                Instant Certificate
              </h3>
              <p className="text-xs sm:text-sm text-gray-600">
                Get your Udyam certificate immediately after successful
                registration.
              </p>
            </div>
            <div className="p-4 sm:p-6 bg-white rounded-lg shadow-sm sm:col-span-2 md:col-span-1">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
                <Globe className="w-5 h-5 sm:w-6 sm:h-6 text-orange-600" />
              </div>
              <h3 className="font-semibold mb-2 text-sm sm:text-base">
                Government Benefits
              </h3>
              <p className="text-xs sm:text-sm text-gray-600">
                Access various government schemes and benefits for MSMEs.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

const RegistrationComplete = () => {
  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardContent className="pt-8 pb-8">
        <div className="text-center space-y-6">
          <div className="mx-auto w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
            <CheckCircle2 className="w-10 h-10 text-green-600" />
          </div>

          <div>
            <h3 className="text-2xl font-bold text-green-700 mb-2">
              Registration Successful!
            </h3>
            <p className="text-lg text-gray-600 mb-4">
              Your Udyam registration has been completed successfully.
            </p>
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-green-800">
                <strong>Reference Number:</strong> UDYAM-
                {Math.random().toString(36).substr(2, 9).toUpperCase()}
              </p>
              <p className="text-sm text-green-800 mt-1">
                Your Udyam certificate will be sent to your registered email
                address within 24 hours.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <button
              className="w-full bg-primary text-white py-3 px-6 rounded-lg font-medium hover:bg-primary/90 transition-colors"
              onClick={() => (window.location.href = "/")}
            >
              Register Another Enterprise
            </button>
          </div>

          <p className="text-xs text-gray-500">
            Keep your reference number safe for future correspondence.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
