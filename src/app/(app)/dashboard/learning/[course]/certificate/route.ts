import { NextResponse, type NextRequest } from "next/server";
import { requireStudent } from "@/lib/auth/session";
import { courseDetail, type IssuedCertificate } from "@/lib/certificates/model";
import { certificateFileName, renderCertificatePdf } from "@/lib/certificates/pdf";
import { getOutline } from "@/lib/data/learning";
import { site } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";

/**
 * The signed-in student's certificate for a completed course, as a PDF.
 * The first request issues it (name and course title are kept as they are
 * then); later requests return the same certificate.
 *
 *   /dashboard/learning/<course>/certificate            → opens in the browser
 *   /dashboard/learning/<course>/certificate?download=1 → download
 */
export async function GET(request: NextRequest, { params }: RouteContext<"/dashboard/learning/[course]/certificate">) {
  const { course } = await params;
  await requireStudent(`/dashboard/learning/${course}`);
  const outline = await getOutline(course);
  const back = new URL(`/dashboard/learning/${encodeURIComponent(course)}`, request.url);
  if (!outline?.completed_at) return NextResponse.redirect(back);

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("issue_course_certificate", { p_course: outline.id });
  if (error || !data) {
    if (error?.message.includes("Add your name")) return NextResponse.redirect(new URL("/dashboard/profile?notice=certificate-name", request.url));
    console.error("issue_course_certificate failed", error?.code, error?.message);
    back.searchParams.set("notice", "certificate-failed");
    return NextResponse.redirect(back);
  }
  const cert = data as IssuedCertificate;
  if (cert.revoked) {
    back.searchParams.set("notice", "certificate-revoked");
    return NextResponse.redirect(back);
  }

  const verifyUrl = new URL(`/certificados/${cert.code}`, site.appUrl);
  const pdf = await renderCertificatePdf({
    code: cert.code,
    recipientName: cert.recipient_name,
    courseTitle: cert.course_title,
    courseDetail: cert.course_description ?? courseDetail(outline),
    issuedAt: new Date(cert.issued_at),
    verifyUrl: verifyUrl.toString(),
    verifyLabel: `${verifyUrl.host}/certificados`,
  });
  const disposition = request.nextUrl.searchParams.get("download") === "1" ? "attachment" : "inline";
  return new NextResponse(Buffer.from(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${disposition}; filename="${certificateFileName(cert.code)}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
