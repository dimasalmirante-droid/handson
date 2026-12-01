import { cache } from "react";
import { CERTIFICATE_CODE, type CertificateCheck } from "@/lib/certificates/model";
import { createClient } from "@/lib/supabase/server";

/** Public check of a certificate code. Works for signed-out visitors; shows only what the certificate shows. */
export const verifyCertificate = cache(async (code: string): Promise<CertificateCheck | null> => {
  const c = code.trim().toUpperCase();
  if (!CERTIFICATE_CODE.test(c)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("verify_course_certificate", { p_code: c });
  if (error) {
    console.error("verify_course_certificate failed", error.code, error.message);
    return null;
  }
  return (data as CertificateCheck | null) ?? null;
});
