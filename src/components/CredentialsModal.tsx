import React, { useState } from 'react';
import { X, Plus, Trash2, Check } from 'lucide-react';
import { CertificationItem } from '../data/portfolioData';

interface CredentialsModalProps {
  isOpen: boolean;
  onClose: () => void;
  linkedinUrl: string;
  onSaveLinkedinUrl: (url: string) => void;
  certifications: CertificationItem[];
  onSaveCertifications: (certs: CertificationItem[]) => void;
}

export const CredentialsModal: React.FC<CredentialsModalProps> = ({
  isOpen,
  onClose,
  linkedinUrl,
  onSaveLinkedinUrl,
  certifications,
  onSaveCertifications,
}) => {
  const [draftLinkedin, setDraftLinkedin] = useState(linkedinUrl);
  const [draftCerts, setDraftCerts] = useState<CertificationItem[]>(certifications);
  const [newTitle, setNewTitle] = useState('');
  const [newIssuer, setNewIssuer] = useState('');
  const [newDate, setNewDate] = useState('');
  const [newVerified, setNewVerified] = useState(true);

  if (!isOpen) return null;

  const handleToggleVerified = (id: string) => {
    setDraftCerts((prev) =>
      prev.map((c) => (c.id === id ? { ...c, verified: !c.verified } : c))
    );
  };

  const handleUpdateCertField = (
    id: string,
    field: keyof CertificationItem,
    value: string
  ) => {
    setDraftCerts((prev) =>
      prev.map((c) => (c.id === id ? { ...c, [field]: value } : c))
    );
  };

  const handleDeleteCert = (id: string) => {
    setDraftCerts((prev) => prev.filter((c) => c.id !== id));
  };

  const handleAddCert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newIssuer.trim()) return;
    const item: CertificationItem = {
      id: `cert-${Date.now()}`,
      title: newTitle.trim(),
      issuer: newIssuer.trim(),
      issueDate: newDate.trim() || 'Verified',
      verified: newVerified,
    };
    setDraftCerts((prev) => [...prev, item]);
    setNewTitle('');
    setNewIssuer('');
    setNewDate('');
  };

  const handleSaveAll = () => {
    onSaveLinkedinUrl(draftLinkedin.trim() || 'https://www.linkedin.com/in/mivishvajeet');
    onSaveCertifications(draftCerts);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/80 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="credentials-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl my-auto bg-[#FBF9F5] dark:bg-[#111723] border border-stone-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-stone-200 dark:border-slate-800">
          <div>
            <h2
              id="credentials-modal-title"
              className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100"
            >
              Edit Profile Links & Verified Certifications
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Only certifications marked as Verified are displayed publicly on the portfolio.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close editor"
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-stone-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="max-h-[75vh] overflow-y-auto p-6 space-y-6">
          {/* Editable LinkedIn Profile URL */}
          <div className="space-y-2">
            <label
              htmlFor="linkedin-url-input"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              LinkedIn Profile URL
            </label>
            <input
              id="linkedin-url-input"
              type="url"
              value={draftLinkedin}
              onChange={(e) => setDraftLinkedin(e.target.value)}
              placeholder="https://www.linkedin.com/in/your-profile"
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-white dark:bg-slate-900 border border-stone-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-600 dark:focus:border-teal-400"
            />
          </div>

          {/* Existing Certifications List */}
          <div className="space-y-3 pt-4 border-t border-stone-200 dark:border-slate-800">
            <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Certification Entries ({draftCerts.filter((c) => c.verified).length} Verified Publicly)
            </h3>

            <div className="space-y-3">
              {draftCerts.map((cert) => (
                <div
                  key={cert.id}
                  className="p-4 rounded-xl bg-white dark:bg-slate-900/80 border border-stone-200 dark:border-slate-800 space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={cert.title}
                      onChange={(e) =>
                        handleUpdateCertField(cert.id, 'title', e.target.value)
                      }
                      aria-label="Certification Title"
                      className="px-3 py-1.5 text-sm rounded-lg bg-stone-50 dark:bg-slate-950 border border-stone-200 dark:border-slate-800 text-slate-900 dark:text-slate-100"
                    />
                    <input
                      type="text"
                      value={cert.issuer}
                      onChange={(e) =>
                        handleUpdateCertField(cert.id, 'issuer', e.target.value)
                      }
                      aria-label="Certification Issuer"
                      className="px-3 py-1.5 text-sm rounded-lg bg-stone-50 dark:bg-slate-950 border border-stone-200 dark:border-slate-800 text-slate-900 dark:text-slate-100"
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <input
                      type="text"
                      value={cert.issueDate}
                      onChange={(e) =>
                        handleUpdateCertField(cert.id, 'issueDate', e.target.value)
                      }
                      placeholder="Issue Year / Date"
                      aria-label="Issue Date"
                      className="px-3 py-1 text-xs font-mono-code rounded-lg bg-stone-50 dark:bg-slate-950 border border-stone-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                    />

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleVerified(cert.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          cert.verified
                            ? 'bg-teal-700/10 dark:bg-teal-400/15 border-teal-600/40 dark:border-teal-400/40 text-teal-800 dark:text-teal-300'
                            : 'bg-stone-100 dark:bg-slate-800 border-stone-300 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{cert.verified ? 'Verified (Displayed)' : 'Unverified (Hidden)'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteCert(cert.id)}
                        aria-label="Remove certification entry"
                        className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Add New Verified Certification */}
          <form
            onSubmit={handleAddCert}
            className="p-4 rounded-xl bg-stone-100/70 dark:bg-slate-900/50 border border-stone-200 dark:border-slate-800 space-y-3"
          >
            <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Add New Certification
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                placeholder="Certification Name"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="px-3 py-2 text-xs rounded-lg bg-white dark:bg-slate-900 border border-stone-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
              />
              <input
                type="text"
                placeholder="Issuing Organization"
                value={newIssuer}
                onChange={(e) => setNewIssuer(e.target.value)}
                className="px-3 py-2 text-xs rounded-lg bg-white dark:bg-slate-900 border border-stone-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
              />
              <input
                type="text"
                placeholder="Year (e.g., 2026)"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="px-3 py-2 text-xs rounded-lg bg-white dark:bg-slate-900 border border-stone-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div className="flex items-center justify-between pt-1">
              <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newVerified}
                  onChange={(e) => setNewVerified(e.target.checked)}
                  className="rounded border-stone-300 text-teal-600 focus:ring-teal-500"
                />
                <span>Mark as Verified immediately</span>
              </label>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-800 border border-stone-300 dark:border-slate-700 rounded-lg hover:bg-stone-50 dark:hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Entry</span>
              </button>
            </div>
          </form>
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-stone-200 dark:border-slate-800 bg-stone-100/50 dark:bg-slate-900/50">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSaveAll}
            className="px-4 py-2 text-xs font-semibold text-white dark:text-slate-950 bg-teal-700 dark:bg-teal-400 rounded-lg hover:bg-teal-800 dark:hover:bg-teal-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
};
