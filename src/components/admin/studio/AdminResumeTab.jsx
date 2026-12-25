import React, { useRef, useState } from 'react';
import { FileText, Upload, CheckCircle2, Trash2, Loader2, Sparkles, Download, } from 'lucide-react';
import { api } from '../../../services/api';
import { ResumeDiffReview } from '../ResumeDiffReview';
import { SectionCard, TabHeader, PrimaryButton, SecondaryButton } from './ui';
export const AdminResumeTab = ({ data, onChange, onCommit, }) => {
    const simpleFileRef = useRef(null);
    const parseFileRef = useRef(null);
    const [uploadingSimple, setUploadingSimple] = useState(false);
    const [parsing, setParsing] = useState(false);
    const [error, setError] = useState(null);
    const [extracted, setExtracted] = useState(null);
    const [parsedMeta, setParsedMeta] = useState(null);
    const resumes = data.resumes || [];
    const handleSimpleUpload = async (e) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file)
            return;
        setUploadingSimple(true);
        setError(null);
        try {
            const res = await api.uploadMedia(file, 'resume', file.name);
            if (res.success && res.media) {
                let fileDataUrl;
                if (file.type === 'application/pdf' && file.size <= 450 * 1024) {
                    try {
                        fileDataUrl = await new Promise((resolve, reject) => {
                            const reader = new FileReader();
                            reader.onload = () => resolve(String(reader.result || ''));
                            reader.onerror = () => reject(reader.error);
                            reader.readAsDataURL(file);
                        });
                    }
                    catch {
                        fileDataUrl = undefined;
                    }
                }
                const version = {
                    id: `res-${Date.now()}`,
                    fileName: file.name,
                    fileSize: file.size,
                    uploadedAt: new Date().toISOString(),
                    fileUrl: res.media.url,
                    ...(fileDataUrl ? { fileDataUrl } : {}),
                    isActive: true,
                };
                onChange((prev) => ({
                    ...prev,
                    resumes: [
                        version,
                        ...(prev.resumes || []).map((r) => ({ ...r, isActive: false })),
                    ],
                    resume: {
                        pdfUrl: version.fileUrl,
                        lastUpdated: new Date().toLocaleDateString('en-US', {
                            month: 'short',
                            year: 'numeric',
                        }),
                        fileSize: `${Math.max(1, Math.round(file.size / 1024))} KB`,
                    },
                }));
            }
            else {
                setError(res.error || 'Could not upload PDF file.');
            }
        }
        catch (err) {
            setError(err?.message || 'Upload failed.');
        }
        finally {
            setUploadingSimple(false);
        }
    };
    const handleParseUpload = async (e) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file)
            return;
        setParsing(true);
        setError(null);
        setExtracted(null);
        try {
            const res = await api.uploadAndParseResume(file);
            if (res.success && res.extractedData) {
                setExtracted(res.extractedData);
                setParsedMeta({
                    fileName: file.name,
                    fileSize: file.size,
                    fileUrl: res.resumeVersion?.fileUrl,
                    resumeVersion: res.resumeVersion,
                });
            }
            else {
                setError(res.error || 'Could not parse this resume.');
            }
        }
        catch (err) {
            setError(err?.message || 'Parsing failed.');
        }
        finally {
            setParsing(false);
        }
    };
    const setActiveResume = (id) => {
        onChange((prev) => {
            const nextList = (prev.resumes || []).map((r) => ({ ...r, isActive: r.id === id }));
            const chosen = nextList.find((r) => r.id === id);
            return {
                ...prev,
                resumes: nextList,
                resume: chosen
                    ? {
                        pdfUrl: chosen.fileUrl,
                        lastUpdated: new Date(chosen.uploadedAt).toLocaleDateString('en-US', {
                            month: 'short',
                            year: 'numeric',
                        }),
                        fileSize: `${Math.max(1, Math.round((chosen.fileSize || 0) / 1024))} KB`,
                    }
                    : prev.resume,
            };
        });
    };
    const deleteResume = (id) => {
        onChange((prev) => ({
            ...prev,
            resumes: (prev.resumes || []).filter((r) => r.id !== id),
        }));
    };
    if (extracted) {
        return (<div className="space-y-4">
        <ResumeDiffReview currentData={data} extractedData={extracted} newResumeMeta={parsedMeta
                ? {
                    fileName: parsedMeta.fileName,
                    fileSize: parsedMeta.fileSize,
                    fileUrl: parsedMeta.fileUrl,
                }
                : undefined} onCancel={() => {
                setExtracted(null);
                setParsedMeta(null);
            }} onApplyChanges={async (mergedData) => {
                const withResume = parsedMeta?.resumeVersion
                    ? {
                        ...mergedData,
                        resumes: [
                            { ...parsedMeta.resumeVersion, isActive: true },
                            ...(mergedData.resumes || []).map((r) => ({ ...r, isActive: false })),
                        ],
                        resume: {
                            pdfUrl: parsedMeta.resumeVersion.fileUrl,
                            lastUpdated: new Date().toLocaleDateString('en-US', {
                                month: 'short',
                                year: 'numeric',
                            }),
                            fileSize: `${Math.max(1, Math.round((parsedMeta.resumeVersion.fileSize || 0) / 1024))} KB`,
                        },
                    }
                    : mergedData;
                await onCommit(withResume);
                setExtracted(null);
                setParsedMeta(null);
            }}/>
      </div>);
    }
    return (<div className="space-y-6">
      <TabHeader kicker="Documents" title="Resume & Import" description="Upload the PDF served by your Hero Download Resume button, or parse a resume to review and merge updates into your profile."/>

      {error && (<div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-[13px] text-red-600 dark:text-red-400">
          {error}
        </div>)}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SectionCard title="Upload Downloadable PDF" description="Sets the file visitors download when they click Download Resume in the Hero section.">
          <div className="flex flex-col items-start gap-4">
            <div className="w-full rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 bg-zinc-50/70 dark:bg-[#141722] p-6 text-center">
              <FileText className="w-7 h-7 text-blue-600 dark:text-blue-400 mx-auto mb-2"/>
              <p className="text-[13.5px] font-medium text-[#101218] dark:text-[#F4F5F8]">
                Direct PDF Replacement
              </p>
              <p className="text-[12.5px] text-zinc-500 mt-1 mb-4">
                Does not overwrite your portfolio text or projects.
              </p>
              <PrimaryButton onClick={() => simpleFileRef.current?.click()} disabled={uploadingSimple}>
                {uploadingSimple ? (<Loader2 className="w-4 h-4 animate-spin"/>) : (<Upload className="w-4 h-4"/>)}
                <span>{uploadingSimple ? 'Uploading...' : 'Select Resume PDF'}</span>
              </PrimaryButton>
              <input ref={simpleFileRef} type="file" accept=".pdf,application/pdf" onChange={handleSimpleUpload} className="hidden"/>
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Parse & Sync from Resume" description="Extract profile, skills, experience, education, projects, and achievements into a side-by-side review screen.">
          <div className="w-full rounded-xl border border-dashed border-violet-500/40 bg-violet-500/5 p-6 text-center">
            <Sparkles className="w-7 h-7 text-violet-600 dark:text-violet-400 mx-auto mb-2"/>
            <p className="text-[13.5px] font-medium text-[#101218] dark:text-[#F4F5F8]">
              Smart Resume Import
            </p>
            <p className="text-[12.5px] text-zinc-500 mt-1 mb-4">
              Review every detected change before accepting or rejecting it.
            </p>
            <SecondaryButton onClick={() => parseFileRef.current?.click()} disabled={parsing}>
              {parsing ? (<Loader2 className="w-4 h-4 animate-spin"/>) : (<Upload className="w-4 h-4"/>)}
              <span>{parsing ? 'Parsing Resume...' : 'Upload PDF / DOCX to Parse'}</span>
            </SecondaryButton>
            <input ref={parseFileRef} type="file" accept=".pdf,.doc,.docx,application/pdf" onChange={handleParseUpload} className="hidden"/>
          </div>
        </SectionCard>
      </div>

      {/* Stored Resume Versions */}
      <SectionCard title={`Resume Versions (${resumes.length})`} description="Select which uploaded version is active for download on your live site.">
        {resumes.length === 0 ? (<p className="text-[13.5px] text-zinc-500 text-center py-6">
            No resume PDFs uploaded yet.
          </p>) : (<div className="divide-y divide-zinc-200/70 dark:divide-zinc-800/70">
            {resumes.map((r) => (<div key={r.id} className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${r.isActive
                    ? 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400'
                    : 'bg-zinc-100 dark:bg-[#141722] text-zinc-500'}`}>
                    <FileText className="w-5 h-5"/>
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[14px] font-medium text-[#101218] dark:text-[#F4F5F8] truncate">
                        {r.fileName}
                      </span>
                      {r.isActive && (<span className="inline-flex items-center gap-1 font-mono text-[11px] px-2 py-0.5 rounded bg-emerald-500/12 text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="w-3 h-3"/>
                          Active
                        </span>)}
                    </div>
                    <div className="font-mono text-[11.5px] text-zinc-500">
                      {Math.max(1, Math.round((r.fileSize || 0) / 1024))} KB ·{' '}
                      {new Date(r.uploadedAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {!r.isActive && (<SecondaryButton onClick={() => setActiveResume(r.id)} className="py-1.5 text-[12.5px]">
                      Set Active
                    </SecondaryButton>)}
                  <a href={r.fileUrl} download={r.fileName} className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors" title="Download">
                    <Download className="w-4 h-4"/>
                  </a>
                  <button type="button" onClick={() => deleteResume(r.id)} className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-red-500 hover:border-red-500/40 transition-colors cursor-pointer" title="Delete version">
                    <Trash2 className="w-4 h-4"/>
                  </button>
                </div>
              </div>))}
          </div>)}
      </SectionCard>
    </div>);
};
