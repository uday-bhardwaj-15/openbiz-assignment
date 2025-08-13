import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Shield, AlertCircle, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

const aadhaarSchema = z.object({
  aadhaar: z
    .string()
    .min(12, "Aadhaar number must be 12 digits")
    .max(12, "Aadhaar number must be 12 digits")
    .regex(/^\d{12}$/, "Aadhaar number must contain only digits"),
});

const otpSchema = z.object({
  otp: z
    .string()
    .min(6, "OTP must be 6 digits")
    .max(6, "OTP must be 6 digits")
    .regex(/^\d{6}$/, "OTP must contain only digits"),
});

type AadhaarForm = z.infer<typeof aadhaarSchema>;
type OTPForm = z.infer<typeof otpSchema>;

interface Step1AadhaarFormProps {
  onNext: () => void;
}

export const Step1AadhaarForm = ({ onNext }: Step1AadhaarFormProps) => {
  const [otpSent, setOtpSent] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [error, setError] = useState("");

  const aadhaarForm = useForm<AadhaarForm>({
    resolver: zodResolver(aadhaarSchema),
    defaultValues: { aadhaar: "" },
  });

  const otpForm = useForm<OTPForm>({
    resolver: zodResolver(otpSchema),
    defaultValues: { otp: "" },
  });

  const handleSendOTP = async (data: AadhaarForm) => {
    setError("");
    setIsVerifying(true);

    // Simulate API call to send OTP
    await new Promise((resolve) => setTimeout(resolve, 1500));

    setOtpSent(true);
    setIsVerifying(false);
  };

  const handleVerifyOTP = async (data: OTPForm) => {
    setError("");
    setIsVerifying(true);

    // Simulate API call to verify OTP
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // Mock validation - in real app this would call actual API
    if (data.otp === "123456") {
      setOtpVerified(true);
      setIsVerifying(false);

      // Store Aadhaar in localStorage
      localStorage.setItem("aadhaar", aadhaarForm.getValues("aadhaar"));

      setTimeout(() => {
        onNext();
      }, 1000);
    } else {
      setError("Invalid OTP. Please try again. (Use 123456 for demo)");
      setIsVerifying(false);
    }
  };

  const formatAadhaarInput = (value: string) => {
    // Remove all non-digits and limit to 12 characters
    const digits = value.replace(/\D/g, "").slice(0, 12);
    // Add spaces every 4 digits for display
    return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader className="text-center">
        <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
          <Shield className="w-8 h-8 text-primary" />
        </div>
        <CardTitle className="text-2xl font-bold">
          Aadhaar Verification
        </CardTitle>
        <CardDescription className="text-lg">
          Please enter your 12-digit Aadhaar number to proceed with registration
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {!otpSent ? (
          <form
            onSubmit={aadhaarForm.handleSubmit(handleSendOTP)}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label htmlFor="aadhaar" className="text-sm font-medium">
                Aadhaar Number <span className="text-destructive">*</span>
              </Label>
              <Input
                id="aadhaar"
                type="text"
                placeholder="1234 5678 9012"
                {...aadhaarForm.register("aadhaar")}
                onChange={(e) => {
                  const formatted = formatAadhaarInput(e.target.value);
                  const digits = formatted.replace(/\s/g, "");

                  // Clear any existing errors first
                  aadhaarForm.clearErrors("aadhaar");

                  // Set the value and validate
                  aadhaarForm.setValue("aadhaar", digits, {
                    shouldValidate: true,
                  });
                  e.target.value = formatted;

                  // If we have exactly 12 digits, trigger validation
                  if (digits.length === 12) {
                    aadhaarForm.trigger("aadhaar");
                  }
                }}
                className={cn(
                  "text-center text-lg tracking-wider",
                  aadhaarForm.formState.errors.aadhaar && "border-destructive",
                  aadhaarForm.watch("aadhaar")?.length === 12 &&
                    !aadhaarForm.formState.errors.aadhaar &&
                    "border-green-500"
                )}
                maxLength={14} // Account for spaces in display
              />
              {aadhaarForm.formState.errors.aadhaar ? (
                <p className="text-sm text-destructive flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {aadhaarForm.formState.errors.aadhaar.message}
                </p>
              ) : aadhaarForm.watch("aadhaar")?.length === 12 ? (
                <p className="text-sm text-green-600 flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" />
                  Valid Aadhaar number format
                </p>
              ) : null}
              <div className="text-xs text-muted-foreground space-y-1">
                <div className="flex justify-between items-center">
                  <button
                    type="button"
                    onClick={() => {
                      const demoAadhaar = "123456789012";
                      aadhaarForm.setValue("aadhaar", demoAadhaar, {
                        shouldValidate: true,
                      });
                      const input = document.getElementById(
                        "aadhaar"
                      ) as HTMLInputElement;
                      if (input) {
                        input.value = formatAadhaarInput(demoAadhaar);
                      }
                    }}
                    className="text-blue-600 hover:text-blue-800 underline"
                  >
                    Click to use demo: 1234 5678 9012
                  </button>
                  <span
                    className={cn(
                      "font-medium",
                      aadhaarForm.watch("aadhaar")?.length === 12
                        ? "text-green-600"
                        : "text-gray-500"
                    )}
                  >
                    {aadhaarForm.watch("aadhaar")?.length || 0}/12 digits
                  </span>
                </div>
                <p>Enter all 12 digits of your Aadhaar number</p>
              </div>
            </div>

            <Alert>
              <Shield className="w-4 h-4" />
              <AlertDescription>
                Your Aadhaar details are securely encrypted and used only for
                verification purposes as per UIDAI guidelines.
              </AlertDescription>
            </Alert>

            <Button
              type="submit"
              className="w-full py-6 text-lg"
              disabled={
                isVerifying ||
                aadhaarForm.watch("aadhaar")?.length !== 12 ||
                !!aadhaarForm.formState.errors.aadhaar
              }
            >
              {isVerifying ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Sending OTP...
                </>
              ) : (
                "Send OTP"
              )}
            </Button>
          </form>
        ) : !otpVerified ? (
          <form
            onSubmit={otpForm.handleSubmit(handleVerifyOTP)}
            className="space-y-4"
          >
            <div className="text-center space-y-2">
              <div className="mx-auto w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-green-600" />
              </div>
              <p className="text-sm text-muted-foreground">
                OTP sent to your registered mobile number ending with ****
                {aadhaarForm.getValues("aadhaar").slice(-2)}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="otp" className="text-sm font-medium">
                Enter OTP <span className="text-destructive">*</span>
              </Label>
              <Input
                id="otp"
                type="text"
                placeholder="Enter 6-digit OTP"
                {...otpForm.register("otp")}
                className={cn(
                  "text-center text-lg tracking-widest",
                  otpForm.formState.errors.otp && "border-destructive"
                )}
                maxLength={6}
              />
              {otpForm.formState.errors.otp && (
                <p className="text-sm text-destructive flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {otpForm.formState.errors.otp.message}
                </p>
              )}
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertCircle className="w-4 h-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOtpSent(false)}
                className="flex-1"
              >
                Back
              </Button>
              <Button
                type="submit"
                className="flex-1 py-6"
                disabled={isVerifying}
              >
                {isVerifying ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  "Verify OTP"
                )}
              </Button>
            </div>

            <p className="text-xs text-center text-muted-foreground">
              Demo: Use OTP <strong>123456</strong> for verification
            </p>
          </form>
        ) : (
          <div className="text-center space-y-4">
            <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold text-green-700">
              Aadhaar Verified Successfully!
            </h3>
            <p className="text-muted-foreground">
              Proceeding to PAN verification...
            </p>
            <div className="flex justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
