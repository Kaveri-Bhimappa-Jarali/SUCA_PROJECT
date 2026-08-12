import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const API_BASE =
  (typeof import.meta !== "undefined" &&
    import.meta.env &&
    import.meta.env.VITE_API_BASE) ||
  "http://127.0.0.1:8000";

export default function UploadSyllabus() {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // derive administratorId from your stored session
  const sucauser = JSON.parse(localStorage.getItem("sucauser") || "{}");
  const adminId =
    sucauser?.uid || sucauser?.userId || localStorage.getItem("adminId") || "admin:local";

  const onFileChange = (e) => {
    setError("");
    setMessage("");
    const f = e.target.files?.[0];
    if (!f) return setFile(null);
    if (f.type !== "application/pdf") {
      setError("Only PDF files are allowed.");
      return setFile(null);
    }
    // (optional) size limit ~ 10MB
    if (f.size > 10 * 1024 * 1024) {
      setError("File is too large (max 10MB).");
      return setFile(null);
    }
    setFile(f);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    if (!file) return setError("Please select a PDF file.");

    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("adminId", adminId);

      const res = await fetch(`${API_BASE}/api/admin/uploads`, {
        method: "POST",
        body: fd,
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.detail || "Upload failed.");
        return;
      }
      setMessage("Syllabus uploaded successfully ✅");
      setFile(null);
    } catch (err) {
      setError("Upload failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 lg:pl-72 px-4 sm:px-6 lg:px-8 py-6">
      <h1 className="text-2xl font-bold text-slate-800 mb-4">Upload Syllabus PDF</h1>

      <form
        onSubmit={onSubmit}
        className="bg-white rounded-2xl shadow border border-gray-100 p-6 max-w-xl"
      >
        <div className="mb-4">
          <label className="block text-sm font-semibold text-gray-700 mb-2">Administrator ID</label>
          <input
            type="text"
            value={adminId}
            readOnly
            className="w-full bg-gray-50 border-2 border-gray-200 rounded-xl px-4 py-3 text-gray-600"
          />
        </div>

        <div className="mb-6">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Select Syllabus (PDF only)
          </label>
          <input
            type="file"
            accept="application/pdf"
            onChange={onFileChange}
            className="w-full"
          />
          {file && (
            <p className="text-sm text-gray-500 mt-2">
              Selected: <strong>{file.name}</strong> ({Math.round(file.size / 1024)} KB)
            </p>
          )}
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 border-l-4 border-red-500">
            {error}
          </div>
        )}
        {message && (
          <div className="mb-4 p-3 rounded-lg bg-green-50 text-green-700 border-l-4 border-green-500">
            {message}
          </div>
        )}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-500 font-semibold shadow disabled:opacity-60"
          >
            {loading ? "Uploading..." : "Upload PDF"}
          </button>
          <button
            type="button"
            onClick={() => navigate("/upload-syllabus")}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-white text-slate-700 hover:bg-gray-50 border"
          >
            Back to Dashboard
          </button>
        </div>
      </form>

      {/* Tip / info */}
      <div className="mt-6 text-sm text-slate-500 max-w-xl">
        After upload, a metadata row is saved in <code>administrator_uploads</code> with time, date,
        administratorId, filename, size, and a GridFS file id. The raw PDF is stored in the GridFS
        bucket <code>admin_uploads</code>.
      </div>
    </div>
  );
}
