// import { useState } from 'react';
// import axios from 'axios';
// import { auth } from '../../firebase';

// export default function UploadData() {
//   const [file, setFile] = useState(null);
//   const [uploadType, setUploadType] = useState('marks');
//   const [csvPreview, setCsvPreview] = useState([]);
//   const [message, setMessage] = useState('');
//   const [loading, setLoading] = useState(false);

//   const handleFileChange = (e) => {
//     const selected = e.target.files[0];
//     setFile(selected);
//     setMessage('');

//     if (selected && selected.type === 'text/csv') {
//       const reader = new FileReader();
//       reader.onload = (evt) => {
//         const lines = evt.target.result.split('\n').slice(0, 5);
//         setCsvPreview(lines.map(l => l.split(',')));
//       };
//       reader.readAsText(selected);
//     } else {
//       setMessage('Please upload a valid CSV file.');
//       setCsvPreview([]);
//     }
//   };

//   const handleUpload = async () => {
//     if (!file) return setMessage("No file selected");
//     setLoading(true);
//     setMessage('');

//     try {
//       const token = await auth.currentUser.getIdToken();
//       const formData = new FormData();
//       formData.append('file', file);

//       const res = await axios.post(
//         `http://localhost:8000/api/teacher/upload-csv/${uploadType}`,
//         formData,
//         {
//           headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' },
//         }
//       );

//       setMessage(`Upload ${res.data.uploaded_count || 0} records successfully!`);
//       setCsvPreview([]);
//       setFile(null);
//       // Reset file input
//       document.querySelector('input[type="file"]').value = '';
//     } catch (err) {
//       console.error(err);
//       setMessage("Upload failed. Try again.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="max-w-xl mx-auto mt-10 p-6 bg-white rounded shadow border">
//       <h1 className="text-xl font-bold text-blue-800 mb-4">Upload Data</h1>

//       <div className="mb-4">
//         <label className="block text-sm font-medium mb-1">Select Upload Type:</label>
//         <select
//           className="border px-3 py-2 rounded w-full"
//           value={uploadType}
//           onChange={e => setUploadType(e.target.value)}
//         >
//           <option value="marks">Marks</option>
//           <option value="attendance">Attendance</option>
//           <option value="syllabus">Syllabus</option>
//         </select>
//       </div>

//       <input type="file" accept=".csv" onChange={handleFileChange} className="mb-4" />
      
//       {csvPreview.length > 0 && (
//         <table className="text-sm w-full table-auto border mb-4">
//           <tbody>
//             {csvPreview.map((row, i) => (
//               <tr key={i}>
//                 {row.map((c, j) => (
//                   <td key={j} className="border px-2 py-1 text-xs">{c}</td>
//                 ))}
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       )}

//       <button
//         className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded disabled:opacity-50"
//         onClick={handleUpload}
//         disabled={loading || !file}
//       >
//         {loading ? 'Uploading...' : 'Upload CSV'}
//       </button>

//       {message && <p className="mt-4 text-sm text-gray-700">{message}</p>}
//     </div>
//   );
// }
import { useState } from 'react';
import axios from 'axios';
import { auth } from '../../firebase';

export default function UploadData() {
  const [file, setFile] = useState(null);
  const [uploadType, setUploadType] = useState('marks');
  const [csvPreview, setCsvPreview] = useState([]);
  const [pdfPreview, setPdfPreview] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    setFile(selected);
    setMessage('');
    setCsvPreview([]);
    setPdfPreview('');

    if (!selected) return;

    if (uploadType !== "syllabus" && selected.type === "text/csv") {
      const reader = new FileReader();
      reader.onload = (evt) => {
        const lines = evt.target.result.split('\n').slice(0, 5);
        setCsvPreview(lines.map(l => l.split(',')));
      };
      reader.readAsText(selected);
    } else if (uploadType === "syllabus" && selected.type === "application/pdf") {
      setPdfPreview(`PDF selected: ${selected.name}`);
    } else {
      setMessage("Please upload a valid file (CSV or PDF).");
      setFile(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return setMessage("No file selected");
    setLoading(true);
    setMessage('');

    try {
      const token = await auth.currentUser.getIdToken();
      const formData = new FormData();
      formData.append('file', file);

      const res = await axios.post(
        `http://localhost:8000/api/teacher/upload-file/${uploadType}`,
        formData,
        {
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' },
        }
      );

      setMessage(`Uploaded ${res.data.uploaded_count || 0} records successfully!`);
      setCsvPreview([]);
      setPdfPreview('');
      setFile(null);
      document.querySelector('input[type="file"]').value = '';
    } catch (err) {
      console.error(err);
      setMessage("Upload failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto mt-10 p-6 bg-white rounded shadow border">
      <h1 className="text-xl font-bold text-blue-800 mb-4">Upload Data</h1>

      <div className="mb-4">
        <label className="block text-sm font-medium mb-1">Select Upload Type:</label>
        <select
          className="border px-3 py-2 rounded w-full"
          value={uploadType}
          onChange={e => setUploadType(e.target.value)}
        >
          <option value="marks">Marks</option>
          <option value="attendance">Attendance</option>
          <option value="syllabus">Syllabus</option>
        </select>
      </div>

      <input
        type="file"
        accept={uploadType === "syllabus" ? ".pdf" : ".csv"}
        onChange={handleFileChange}
        className="mb-4"
      />

      {/* CSV preview */}
      {csvPreview.length > 0 && (
        <table className="text-sm w-full table-auto border mb-4">
          <tbody>
            {csvPreview.map((row, i) => (
              <tr key={i}>
                {row.map((c, j) => (
                  <td key={j} className="border px-2 py-1 text-xs">{c}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* PDF preview */}
      {pdfPreview && (
        <p className="text-sm text-gray-600 mb-4">{pdfPreview}</p>
      )}

      <button
        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded disabled:opacity-50"
        onClick={handleUpload}
        disabled={loading || !file}
      >
        {loading ? 'Uploading...' : uploadType === "syllabus" ? 'Upload PDF' : 'Upload CSV'}
      </button>

      {message && <p className="mt-4 text-sm text-gray-700">{message}</p>}
    </div>
  );
}

