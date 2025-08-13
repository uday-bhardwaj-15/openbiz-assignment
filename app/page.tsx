"use client";

import { UdyamRegistration } from "@/components/UdyamForm";
import { Loader2 } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";

export default function Home() {
  const [html, setHtml] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchHTML = async () => {
      try {
        setLoading(true);
        const res = await fetch("/api/udyam");
        if (!res.ok) throw new Error("Failed to fetch HTML");

        const data = await res.text(); // raw HTML from the API
        if (data) {
          setLoading(false);
        }
        // console.log("HTML length:", data.length);
        setHtml(data);
      } catch (err) {
        console.error("Error fetching:", err);
      }
    };

    fetchHTML();
  }, []);
  return (
    <>
      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-screen text-center">
          <Loader2 className="w-10 h-10 text-primary animate-spin mb-3" />
          <p className="text-lg font-medium text-gray-700">
            Fetching Udyam Portal...
          </p>
          <p className="text-sm text-gray-500">
            Please wait while we load the form
          </p>
        </div>
      ) : (
        <UdyamRegistration />
      )}
    </>
  );
}
