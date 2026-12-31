"use client";

import React, { useState, useMemo, useRef } from "react";
import {
  Plus,
  FolderOpen,
  FileText,
  Search,
  Eye,
  Download,
  Trash2,
  Upload,
} from "lucide-react";
import { usePeopleFlow } from "@/context/PeopleFlowContext";
import { useToast } from "@/context/ToastContext";
import type { DocumentCategory, HRDocument } from "@/types";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input, Textarea } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { downloadTextFile, formatDate, formatFileSize } from "@/lib/utils";

const CATEGORIES: DocumentCategory[] = [
  "Handbook",
  "Policy",
  "Contract",
  "Onboarding",
  "Tax Form",
  "Certificate",
];

function categoryVariant(cat: DocumentCategory) {
  switch (cat) {
    case "Handbook":
      return "purple" as const;
    case "Policy":
      return "blue" as const;
    case "Contract":
      return "coral" as const;
    case "Onboarding":
      return "teal" as const;
    case "Tax Form":
      return "amber" as const;
    default:
      return "emerald" as const;
  }
}

export default function DocumentsPage() {
  const { store, addDocument, deleteDocument } = usePeopleFlow();
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<HRDocument | null>(null);
  const [deleting, setDeleting] = useState<HRDocument | null>(null);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<DocumentCategory>("Policy");
  const [fileName, setFileName] = useState("");
  const [fileSize, setFileSize] = useState("240 KB");
  const [mimeType, setMimeType] = useState("application/pdf");
  const [visibility, setVisibility] = useState<HRDocument["visibility"]>("Company-wide");
  const [description, setDescription] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return store.documents.filter((doc) => {
      if (categoryFilter && doc.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        doc.title.toLowerCase().includes(q) ||
        doc.fileName.toLowerCase().includes(q) ||
        doc.category.toLowerCase().includes(q) ||
        doc.description.toLowerCase().includes(q)
      );
    });
  }, [store.documents, search, categoryFilter]);

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setFileSize(formatFileSize(file.size));
    setMimeType(file.type || "application/octet-stream");
    if (!title.trim()) {
      setTitle(file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " "));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!title.trim()) next.title = "Document title is required";
    if (!fileName.trim()) next.fileName = "File name is required";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    addDocument({
      title: title.trim(),
      category,
      fileName: fileName.trim(),
      fileSize: fileSize || "120 KB",
      mimeType,
      uploadedBy: "Maya Chen",
      visibility,
      description: description.trim() || "Stored document metadata in PeopleFlow prototype.",
    });
    showToast("Document added", "success", `${title.trim()} saved to local demo vault.`);
    setModalOpen(false);
    setTitle("");
    setFileName("");
    setDescription("");
  };

  const handleDownloadSummary = (doc: HRDocument) => {
    const summary = [
      `PeopleFlow Document Metadata Summary (Demo Prototype)`,
      `--------------------------------------------------`,
      `Title: ${doc.title}`,
      `Category: ${doc.category}`,
      `File Name: ${doc.fileName}`,
      `Size: ${doc.fileSize}`,
      `Visibility: ${doc.visibility}`,
      `Uploaded By: ${doc.uploadedBy}`,
      `Uploaded At: ${doc.uploadedAt}`,
      `Description: ${doc.description}`,
      ``,
      `Note: This is a frontend prototype. Actual binary files are not uploaded to a server.`,
    ].join("\n");
    downloadTextFile(`${doc.fileName}.summary.txt`, summary);
    showToast("Summary downloaded", "info", `Downloaded metadata summary for ${doc.title}.`);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Documents"
        description="Company handbooks, HR policies, contracts, and onboarding resources."
        badge={<Badge variant="blue">{store.documents.length} files</Badge>}
        actions={
          <Button
            onClick={() => {
              setErrors({});
              setModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Add Document
          </Button>
        }
      />

      <Card padding="none" className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="w-full sm:max-w-sm">
            <Input
              leftIcon={<Search className="h-4 w-4" />}
              placeholder="Search title, filename, category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="w-44">
              <Select
                aria-label="Filter by category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                placeholder="All Categories"
                options={CATEGORIES.map((c) => ({ value: c, label: c }))}
              />
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<FolderOpen className="h-6 w-6" />}
              title="No documents found"
              description="Try changing your search or category filter, or add a new document record."
              action={<Button onClick={() => setModalOpen(true)}>Add Document</Button>}
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((doc) => (
              <div
                key={doc.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-4 hover:border-violet-200 hover:shadow-md transition-all"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
                      <FileText className="h-5 w-5" />
                    </div>
                    <Badge variant={categoryVariant(doc.category)}>{doc.category}</Badge>
                  </div>
                  <h3 className="mt-3 text-sm font-semibold text-slate-900 line-clamp-1">
                    {doc.title}
                  </h3>
                  <p className="mt-0.5 font-mono text-[11px] text-slate-400 truncate">
                    {doc.fileName} · {doc.fileSize}
                  </p>
                  <p className="mt-2 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {doc.description}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <div className="text-[11px] text-slate-400">
                    <span>{formatDate(doc.uploadedAt, store.settings.dateFormat)}</span>
                    <span className="mx-1">·</span>
                    <span>{doc.visibility}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setPreviewDoc(doc)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-violet-50 hover:text-violet-600 cursor-pointer"
                      title="Preview details"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleDownloadSummary(doc)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-blue-50 hover:text-blue-600 cursor-pointer"
                      title="Download metadata summary"
                    >
                      <Download className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleting(doc)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                      title="Delete document"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Add Document Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Document Record"
        description="Prototype mode stores document metadata locally — no files are uploaded to external servers."
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="doc-form">
              Save Document
            </Button>
          </>
        }
      >
        <form id="doc-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div
            onClick={() => fileInputRef.current?.click()}
            className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/70 px-4 py-6 text-center hover:border-violet-300 hover:bg-violet-50/30 transition-colors"
          >
            <Upload className="h-6 w-6 text-violet-500 mb-2" />
            <p className="text-xs font-semibold text-slate-700">
              {fileName ? `Selected: ${fileName} (${fileSize})` : "Click to pick a local file (metadata only)"}
            </p>
            <p className="mt-1 text-[11px] text-slate-400">
              PDF, DOCX, XLSX, or PNG — never leaves your browser
            </p>
            <input ref={fileInputRef} type="file" onChange={handleFilePick} className="hidden" />
          </div>

          <Input
            label="Document Title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            error={errors.title}
            placeholder="e.g. Global Travel & Expense Policy"
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="File Name"
              required
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              error={errors.fileName}
              placeholder="Expense_Policy_2026.pdf"
            />
            <Select
              label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value as DocumentCategory)}
              options={CATEGORIES.map((c) => ({ value: c, label: c }))}
            />
          </div>
          <Select
            label="Visibility"
            value={visibility}
            onChange={(e) => setVisibility(e.target.value as HRDocument["visibility"])}
            options={[
              { value: "Company-wide", label: "Company-wide" },
              { value: "Department", label: "Department" },
              { value: "HR Only", label: "HR Only" },
              { value: "Employee", label: "Employee" },
            ]}
          />
          <Textarea
            label="Description"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief description of what this document covers..."
          />
        </form>
      </Modal>

      {/* Preview Modal */}
      <Modal
        open={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        title={previewDoc?.title || "Document Details"}
        description={previewDoc?.fileName}
        size="md"
        footer={
          previewDoc && (
            <>
              <Button variant="secondary" onClick={() => setPreviewDoc(null)}>
                Close
              </Button>
              <Button onClick={() => handleDownloadSummary(previewDoc)}>
                <Download className="h-4 w-4" />
                Download Summary
              </Button>
            </>
          )
        }
      >
        {previewDoc && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={categoryVariant(previewDoc.category)}>{previewDoc.category}</Badge>
              <Badge variant="neutral">{previewDoc.visibility}</Badge>
              <Badge variant="neutral">{previewDoc.fileSize}</Badge>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-100 p-4 text-sm text-slate-700 leading-relaxed">
              {previewDoc.description}
            </div>
            <dl className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <dt className="text-slate-400">Uploaded By</dt>
                <dd className="font-semibold text-slate-800 mt-0.5">{previewDoc.uploadedBy}</dd>
              </div>
              <div>
                <dt className="text-slate-400">Uploaded Date</dt>
                <dd className="font-semibold text-slate-800 mt-0.5">
                  {formatDate(previewDoc.uploadedAt, store.settings.dateFormat)}
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">MIME Type</dt>
                <dd className="font-mono text-slate-700 mt-0.5 truncate">{previewDoc.mimeType}</dd>
              </div>
              <div>
                <dt className="text-slate-400">Storage Mode</dt>
                <dd className="font-semibold text-amber-700 mt-0.5">Browser localStorage (demo)</dd>
              </div>
            </dl>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (!deleting) return;
          deleteDocument(deleting.id);
          showToast("Document removed", "info", `${deleting.title} was deleted.`);
        }}
        title="Delete document?"
        message="This will remove the document record from your local demo storage."
      />
    </div>
  );
}
