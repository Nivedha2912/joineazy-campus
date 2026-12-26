
import { ExternalLink, FileText } from "lucide-react";

function AssignmentPdfAttachment({ url }) {
  if (!url) return null;

  return (
    <div className="mt-4 border-t border-white/10 pt-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-300">
          <FileText size={15} className="text-indigo-300" />
          Assignment PDF
        </span>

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
    </div>
  );
}

export default AssignmentPdfAttachment;
