import { useState } from "react";
import { ExternalLink, Eye, FileText } from "lucide-react";

function AssignmentPdfAttachment({ url, title }) {
  const [previewOpen, setPreviewOpen] = useState(false);

  if (!url) return null;

  return (
    <div className="mt-4 border-t border-white/10 pt-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-300">
          <FileText size={15} className="text-indigo-300" />
          Assignment PDF
        </span>
        <button
          type="button"
          onClick={() => setPreviewOpen((current) => !current)}
          aria-expanded={previewOpen}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:bg-white/[0.06]"
        >
          <Eye size={14} />
          {previewOpen ? "Hide preview" : "Preview PDF"}
        </button>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-500/10 px-3 py-2 text-xs font-semibold text-indigo-200 transition hover:bg-indigo-500/20"
        >
          Open PDF
          <ExternalLink size={13} />
        </a>
      </div>
      {previewOpen && (
        <div className="mt-4 overflow-hidden rounded-lg border border-white/10 bg-black/20">
          <iframe
            src={url}
            title={`${title} PDF preview`}
            loading="lazy"
            allowFullScreen
            className="h-[320px] w-full sm:h-[520px]"
          />
          <p className="border-t border-white/10 px-3 py-2 text-xs text-slate-400">
            If the preview is unavailable, use Open PDF to view it in OneDrive.
          </p>
        </div>
      )}
    </div>
  );
}

export default AssignmentPdfAttachment;
