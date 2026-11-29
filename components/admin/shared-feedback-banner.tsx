import { CheckCircle2, XCircle } from "lucide-react";

export type FeedbackBannerState = {
  type: "success" | "error";
  message: string;
} | null;

export function AdminFeedbackBanner({
  feedback,
}: {
  feedback: FeedbackBannerState;
}) {
  if (!feedback) return null;

  return (
    <div
      role="status"
      className={`mt-5 flex items-center gap-2 border px-4 py-3 text-xs ${
        feedback.type === "success"
          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
          : "border-red-200 bg-red-50 text-red-700"
      }`}
    >
      {feedback.type === "success" ? (
        <CheckCircle2 size={14} className="shrink-0" />
      ) : (
        <XCircle size={14} className="shrink-0" />
      )}
      <span>{feedback.message}</span>
    </div>
  );
}
