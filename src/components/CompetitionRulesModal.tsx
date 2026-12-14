import { X, Award, Calendar, MapPin, Mail } from 'lucide-react';
import { COMPETITION_GUIDELINES, PAPER_META } from '../data/paperContent';

interface CompetitionRulesModalProps {
  open: boolean;
  onClose: () => void;
}

export function CompetitionRulesModal({ open, onClose }: CompetitionRulesModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="competition-modal-title"
    >
      <div className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-emerald-500/30 bg-[#0B0F17] p-5 sm:p-6 text-slate-100 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-3">
          <div>
            <p className="text-xs font-mono text-emerald-400">{PAPER_META.symposium}</p>
            <h2 id="competition-modal-title" className="mt-1 text-xl font-semibold text-white">
              Poster Competition Guidelines &amp; Symposium Brief
            </h2>
            <p className="mt-0.5 text-xs text-slate-300">{PAPER_META.symposiumTheme}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close symposium guidelines"
            className="rounded-lg border border-slate-700 bg-[#05070A] p-2 text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl border border-emerald-900/60 bg-gradient-to-br from-[#0D3B26]/55 to-[#05070A] p-3">
            <div className="flex items-center gap-2 text-emerald-300 font-medium">
              <Calendar className="h-4 w-4" />
              <span>Judging Schedule</span>
            </div>
            <p className="mt-1 text-slate-200">{PAPER_META.competitionDate}</p>
            <p className="mt-0.5 text-slate-400">Submission Deadline: {PAPER_META.submissionDeadline}</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#05070A] p-3">
            <div className="flex items-center gap-2 text-cyan-300 font-medium">
              <MapPin className="h-4 w-4" />
              <span>Venue &amp; Registration</span>
            </div>
            <p className="mt-1 text-slate-200">{PAPER_META.competitionVenue}</p>
            <p className="mt-0.5 text-slate-400">Obtain poster competition number by Friday, 11 Dec 2026</p>
          </div>
        </div>

        <div className="mt-4">
          <h3 className="text-sm font-semibold text-white">Participation Guidelines</h3>
          <ol className="mt-2 space-y-1.5 text-xs sm:text-sm text-slate-300">
            {COMPETITION_GUIDELINES.map((rule, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="font-mono text-xs text-emerald-400 mt-0.5 tabular-nums">
                  {String(idx + 1).padStart(2, '0')}.
                </span>
                <span>{rule}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-4 rounded-xl border border-emerald-800/50 bg-[#0D3B26]/25 p-3 flex items-start gap-3">
          <Award className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <div className="text-xs font-mono text-emerald-300">Awards</div>
            <p className="text-xs sm:text-sm text-slate-100 mt-0.5">{PAPER_META.awards}</p>
          </div>
        </div>

        <div className="mt-4 border-t border-slate-800 pt-3">
          <div className="text-xs font-semibold text-slate-300">Competition Enquiries</div>
          <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-slate-400">
            {PAPER_META.enquiries.map((contact) => (
              <div key={contact.email} className="rounded-lg border border-slate-800 bg-[#05070A] p-2.5">
                <div className="font-medium text-slate-200">{contact.name}</div>
                <div className="mt-1 flex items-center gap-1.5 text-emerald-400">
                  <Mail className="h-3.5 w-3.5" />
                  <span>{contact.email}</span>
                </div>
                {contact.phone && <div className="mt-0.5 text-slate-400">{contact.phone}</div>}
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-slate-400">{PAPER_META.organizers}</p>
        </div>
      </div>
    </div>
  );
}
