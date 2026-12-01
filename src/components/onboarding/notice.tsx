import { Alert } from "@/components/ui/feedback";

const NOTICES: Record<string, { title: string; body?: string }> = {
  verified: { title: "Email verified", body: "Your account is active. Let's build your profile." },
  "password-updated": { title: "Your password has been updated." },
  "certificate-name": { title: "Add your name to get your certificate", body: "Your certificate shows your first name and surname. Add them under About you, then download it again." },
  "certificate-failed": { title: "Your certificate could not be created", body: "Please try again in a few minutes." },
  "certificate-revoked": { title: "This certificate has been revoked", body: "Contact Handson if you think this is a mistake." },
  "cv-imported": { title: "Details from your CV added", body: "Check each step and complete what is missing. You can change anything." },
};

export function PageNotice({ notice }: { notice: string | string[] | undefined }) {
  const n = typeof notice === "string" ? NOTICES[notice] : undefined;
  if (!n) return null;
  return (
    <Alert tone="success" className="mb-8" title={n.title}>
      {n.body}
    </Alert>
  );
}
