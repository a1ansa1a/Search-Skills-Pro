import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, Link2, FileText, FolderOpen, CheckCircle, Loader2 } from 'lucide-react';
import { uploadSkill, importSkillFromUrl, getSettings } from '../lib/api';
import { toast } from 'sonner';

interface SkillUploadProps {
  onUploaded: () => void;
}

export default function SkillUpload({ onUploaded }: SkillUploadProps) {
  const [tab, setTab] = useState<'file' | 'url'>('file');
  const [url, setUrl] = useState('');
  const [fileContent, setFileContent] = useState('');
  const [fileName, setFileName] = useState('');
  const [targetPath, setTargetPath] = useState('');
  const [paths, setPaths] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  useState(() => {
    getSettings().then(s => {
      setPaths(s.paths || []);
      if (s.paths.length > 0) setTargetPath(s.paths[0]);
    });
  });

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const text = reader.result as string;
      setFileContent(text);
      setPreview(text.substring(0, 500));
    };
    reader.readAsText(file);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'text/markdown': ['.md'], 'text/plain': ['.txt'] },
    maxFiles: 1,
  });

  const handleFileUpload = async () => {
    if (!fileContent || !fileName) return;
    setLoading(true);
    try {
      const res = await uploadSkill(fileContent, fileName, targetPath || undefined);
      toast.success(res.message || 'Skill uploaded successfully');
      setFileContent('');
      setFileName('');
      setPreview(null);
      onUploaded();
    } catch (e: any) {
      toast.error(e.response?.data?.message || 'Upload failed');
    }
    setLoading(false);
  };

  const handleUrlImport = async () => {
    if (!url.trim()) return;
    setLoading(true);
    try {
      const res = await importSkillFromUrl(url.trim(), targetPath || undefined);
      toast.success(res.message || 'Skill imported successfully');
      setUrl('');
      onUploaded();
    } catch (e: any) {
      toast.error(e.response?.data?.message || 'Import failed');
    }
    setLoading(false);
  };

  return (
    <div className="bg-white dark:bg-slate-800/60 rounded-xl border border-gray-200 dark:border-slate-700/50 overflow-hidden">
      {/* Tabs */}
      <div className="flex border-b border-gray-200 dark:border-slate-700">
        <button
          onClick={() => setTab('file')}
          className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium transition-colors ${
            tab === 'file'
              ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600 dark:border-indigo-400 bg-indigo-50/50 dark:bg-indigo-500/5'
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
          }`}
        >
          <Upload className="w-4 h-4" /> Upload File
        </button>
        <button
          onClick={() => setTab('url')}
          className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium transition-colors ${
            tab === 'url'
              ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600 dark:border-indigo-400 bg-indigo-50/50 dark:bg-indigo-500/5'
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
          }`}
        >
          <Link2 className="w-4 h-4" /> Import from URL
        </button>
      </div>

      <div className="p-6 space-y-5">
        {/* Target directory selector */}
        <div>
          <label className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5 block flex items-center gap-1">
            <FolderOpen className="w-3 h-3" /> Save to Directory
          </label>
          <select
            value={targetPath}
            onChange={e => setTargetPath(e.target.value)}
            className="w-full text-sm bg-gray-50 dark:bg-slate-900/50 border border-gray-200 dark:border-slate-700 rounded-lg px-3 py-2 text-gray-700 dark:text-gray-300 focus:ring-1 focus:ring-indigo-500"
          >
            {paths.map(p => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>

        {tab === 'file' ? (
          <>
            {/* Dropzone */}
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
                isDragActive
                  ? 'border-indigo-400 bg-indigo-50 dark:bg-indigo-500/10'
                  : fileName
                    ? 'border-emerald-300 dark:border-emerald-600 bg-emerald-50 dark:bg-emerald-500/5'
                    : 'border-gray-300 dark:border-slate-600 hover:border-indigo-300 dark:hover:border-indigo-500'
              }`}
            >
              <input {...getInputProps()} />
              {fileName ? (
                <div className="flex flex-col items-center gap-2">
                  <FileText className="w-8 h-8 text-emerald-500" />
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{fileName}</p>
                  <p className="text-xs text-gray-400">Click or drop to replace</p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <Upload className="w-8 h-8 text-gray-300 dark:text-gray-600" />
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {isDragActive ? 'Drop it here...' : 'Drag & drop a .md file, or click to select'}
                  </p>
                </div>
              )}
            </div>

            {/* Preview */}
            {preview && (
              <div className="bg-gray-50 dark:bg-slate-900/50 rounded-lg p-4 border border-gray-100 dark:border-slate-700">
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">Preview</p>
                <pre className="text-xs text-gray-600 dark:text-gray-400 whitespace-pre-wrap font-mono line-clamp-6">{preview}</pre>
              </div>
            )}

            <button
              onClick={handleFileUpload}
              disabled={!fileContent || loading}
              className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-600/50 text-white px-4 py-2.5 rounded-lg font-medium transition-colors"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
              {loading ? 'Uploading...' : 'Upload Skill'}
            </button>
          </>
        ) : (
          <>
            {/* URL input */}
            <div>
              <label className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5 block">
                Skill URL (GitHub raw link, gist, etc.)
              </label>
              <input
                type="url"
                value={url}
                onChange={e => setUrl(e.target.value)}
                placeholder="https://raw.githubusercontent.com/user/repo/main/SKILL.md"
                className="w-full text-sm bg-gray-50 dark:bg-slate-900/50 border border-gray-200 dark:border-slate-700 rounded-lg px-3 py-2.5 text-gray-700 dark:text-gray-300 focus:ring-1 focus:ring-indigo-500 placeholder:text-gray-400 dark:placeholder:text-gray-600"
              />
            </div>

            <button
              onClick={handleUrlImport}
              disabled={!url.trim() || loading}
              className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-600/50 text-white px-4 py-2.5 rounded-lg font-medium transition-colors"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Link2 className="w-4 h-4" />}
              {loading ? 'Importing...' : 'Import from URL'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
