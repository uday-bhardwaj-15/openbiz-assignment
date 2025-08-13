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
import {
  Loader2,
  CreditCard,
  AlertCircle,
  CheckCircle2,
  User,
  Phone,
} from "lucide-react";
import { cn } from "@/lib/utils";

const panSchema = z.object({
  pan: z
    .string()
    .min(10, "PAN must be 10 characters")
    .max(10, "PAN must be 10 characters")
    .regex(
      /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/,
      "Invalid PAN format. Format: ABCDE1234F"
    ),
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must not exceed 100 characters")
    .regex(/^[a-zA-Z\s]+$/, "Name must contain only letters and spaces"),
  mobile: z
    .string()
    .min(10, "Mobile number must be 10 digits")
    .max(10, "Mobile number must be 10 digits")
    .regex(/^[6-9]\d{9}$/, "Enter a valid Indian mobile number"),
  email: z.string().email("Enter a valid email address").toLowerCase(),
});

type PANForm = z.infer<typeof panSchema>;

interface Step2PANFormProps {
  onNext: () => void;
  onBack: () => void;
}

export const Step2PANForm = ({ onNext, onBack }: Step2PANFormProps) => {
  const [isVerifying, setIsVerifying] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [error, setError] = useState("");

  const form = useForm<PANForm>({
    resolver: zodResolver(panSchema),
    defaultValues: {
      pan: "",
      name: "",
      mobile: "",
      email: "",
    },
  });
  const handleSubmit = async (data: PANForm) => {
    setError("");
    setIsVerifying(true);

    await new Promise((resolve) => setTimeout(resolve, 2500));

    const validPANs = ["ABCDE1234F", "BVCPS2415K", "AEMPH8583L"];

    if (validPANs.includes(data.pan.toUpperCase())) {
      // ✅ Save Aadhaar from localStorage
      const aadhaar = localStorage.getItem("aadhaar");

      try {
        const res = await fetch("/api/save-registration", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            aadhaar,
            pan: data.pan,
            name: data.name,
            mobile: data.mobile,
            email: data.email,
          }),
        });

        const result = await res.json();
        if (!res.ok) throw new Error(result.error);

        // console.log("Saved:", result);

        setIsVerified(true);
        setIsVerifying(false);
        setTimeout(() => {
          onNext();
        }, 1500);
      } catch (err: any) {
        setError(err.message || "Failed to save data");
        setIsVerifying(false);
      }
    } else {
      setError(
        "PAN verification failed. Please check your PAN number. (Demo: Use ABCDE1234F)"
      );
      setIsVerifying(false);
    }
  };

  const formatPANInput = (value: string) => {
    // Convert to uppercase and limit to 10 characters
    return value.toUpperCase().slice(0, 10);
  };

  const formatMobileInput = (value: string) => {
    // Remove all non-digits and limit to 10 characters
    return value.replace(/\D/g, "").slice(0, 10);
  };

  if (isVerified) {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardContent className="pt-8">
          <div className="text-center space-y-4">
            <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-xl font-semibold text-green-700">
              PAN Verified Successfully!
            </h3>
            <p className="text-muted-foreground">
              Your details have been validated. Registration process completed.
            </p>
            <div className="flex justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader className="text-center">
        <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
          <CreditCard className="w-8 h-8 text-primary" />
        </div>
        <CardTitle className="text-2xl font-bold">
          PAN & Personal Details
        </CardTitle>
        <CardDescription className="text-lg">
          Enter your PAN number and personal details for verification
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
          {/* PAN Number */}
          <div className="space-y-2">
            <Label
              htmlFor="pan"
              className="text-sm font-medium flex items-center gap-2"
            >
              <CreditCard className="w-4 h-4" />
              PAN Number <span className="text-destructive">*</span>
            </Label>
            <Input
              id="pan"
              type="text"
              placeholder="ABCDE1234F"
              {...form.register("pan")}
              onChange={(e) => {
                const formatted = formatPANInput(e.target.value);
                form.setValue("pan", formatted);
                e.target.value = formatted;
              }}
              className={cn(
                "text-center text-lg tracking-wider font-mono",
                form.formState.errors.pan && "border-destructive"
              )}
              maxLength={10}
            />
            {form.formState.errors.pan && (
              <p className="text-sm text-destructive flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {form.formState.errors.pan.message}
              </p>
            )}
            <p className="text-xs text-muted-foreground">
              PAN format: 5 letters + 4 digits + 1 letter (e.g., ABCDE1234F)
            </p>
          </div>

          {/* Full Name */}
          <div className="space-y-2">
            <Label
              htmlFor="name"
              className="text-sm font-medium flex items-center gap-2"
            >
              <User className="w-4 h-4" />
              Full Name (as per PAN) <span className="text-destructive">*</span>
            </Label>
            <Input
              id="name"
              type="text"
              placeholder="Enter your full name"
              {...form.register("name")}
              className={cn(form.formState.errors.name && "border-destructive")}
            />
            {form.formState.errors.name && (
              <p className="text-sm text-destructive flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {form.formState.errors.name.message}
              </p>
            )}
          </div>

          {/* Mobile Number */}
          <div className="space-y-2">
            <Label
              htmlFor="mobile"
              className="text-sm font-medium flex items-center gap-2"
            >
              <Phone className="w-4 h-4" />
              Mobile Number <span className="text-destructive">*</span>
            </Label>
            <Input
              id="mobile"
              type="tel"
              placeholder="Enter 10-digit mobile number"
              {...form.register("mobile")}
              onChange={(e) => {
                const formatted = formatMobileInput(e.target.value);
                form.setValue("mobile", formatted);
                e.target.value = formatted;
              }}
              className={cn(
                "text-center tracking-wider",
                form.formState.errors.mobile && "border-destructive"
              )}
              maxLength={10}
            />
            {form.formState.errors.mobile && (
              <p className="text-sm text-destructive flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {form.formState.errors.mobile.message}
              </p>
            )}
          </div>

          {/* Email */}
          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm font-medium">
              Email Address <span className="text-destructive">*</span>
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="Enter your email address"
              {...form.register("email")}
              className={cn(
                form.formState.errors.email && "border-destructive"
              )}
            />
            {form.formState.errors.email && (
              <p className="text-sm text-destructive flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {form.formState.errors.email.message}
              </p>
            )}
          </div>

          <Alert>
            <CreditCard className="w-4 h-4" />
            <AlertDescription>
              Your PAN details will be verified with Income Tax Department
              records. Ensure all information matches your PAN card exactly.
            </AlertDescription>
          </Alert>

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="w-4 h-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onBack}
              className="flex-1 py-6"
            >
              Back
            </Button>
            <Button
              type="submit"
              className="flex-1 py-6 text-lg"
              disabled={isVerifying}
            >
              {isVerifying ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Verifying PAN...
                </>
              ) : (
                "Verify & Submit"
              )}
            </Button>
          </div>

          <p className="text-xs text-center text-muted-foreground">
            Demo: Use PAN <strong>ABCDE1234F</strong> for successful
            verification
          </p>
        </form>
      </CardContent>
    </Card>
  );
};
