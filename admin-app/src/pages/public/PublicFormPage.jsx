import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Building2, Upload, CheckCircle2, ArrowLeft, RotateCcw } from 'lucide-react';
import api from '../../services/api';

export default function PublicFormPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [pg, setPg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [form, setForm] = useState({
    fullName: '',
    mobileNumber: '',
    fatherName: '',
    fatherMobileNumber: ''
  });
  const [aadhaarFront, setAadhaarFront] = useState(null);
  const [aadhaarBack, setAadhaarBack] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedId, setSubmittedId] = useState('');

  useEffect(() => {
    setLoading(true);
    api
      .get(`/public/pg/${slug}`)
      .then((res) => setPg(res.data.pg))
      .catch((err) => setLoadError(err.response?.data?.message || 'PG form unavailable'))
      .finally(() => setLoading(false));
  }, [slug]);

  function handleBack() {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      window.close();
    }
  }

  function handleResetForm() {
    setForm({
      fullName: '',
      mobileNumber: '',
      fatherName: '',
      fatherMobileNumber: ''
    });
    setAadhaarFront(null);
    setAadhaarBack(null);
    setSubmitError('');
    setSubmittedId('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitError('');
    if (!aadhaarFront || !aadhaarBack) {
      setSubmitError('Please upload both Aadhaar front and back photos');
      return;
    }

    const fd = new FormData();
    fd.append('fullName', form.fullName);
    fd.append('mobileNumber', form.mobileNumber);
    fd.append('fatherName', form.fatherName);
    fd.append('fatherMobileNumber', form.fatherMobileNumber);
    fd.append('aadhaarFront', aadhaarFront);
    fd.append('aadhaarBack', aadhaarBack);

    setSubmitting(true);
    try {
      const { data } = await api.post(`/public/pg/${slug}/apply`, fd);
      setSubmittedId(data.applicationId);
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Failed to submit application');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-transparent p-6 text-[14px] text-[#71717a]">
        Loading registration form...
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-transparent p-6">
        <div className="w-full max-w-md rounded-2xl border hairline app-card p-8 text-center">
          <h1 className="text-[20px] font-medium text-[#1c1917]">Form unavailable</h1>
          <p className="mt-2 text-[14px] text-[#52525b]">{loadError}</p>
          <button
            type="button"
            onClick={handleBack}
            className="mt-6 inline-flex h-9 items-center gap-1.5 rounded-lg border hairline bg-[#f8f9fb] px-4 text-[13px] font-medium text-[#1c1917]"
          >
            <ArrowLeft size={14} strokeWidth={1.5} />
            <span>Go back</span>
          </button>
        </div>
      </div>
    );
  }

  if (submittedId) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-transparent p-5">
        <div className="w-full max-w-md rounded-2xl border hairline app-card p-7 sm:p-8">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#22c55e]/15 text-[#15803d]">
            <CheckCircle2 size={20} strokeWidth={1.5} />
          </div>
          <h1 className="mt-4 text-[22px] font-medium text-[#1c1917]">Application submitted</h1>
          <p className="mt-2 text-[14px] leading-relaxed text-[#52525b]">
            Your KYC details have been sent to {pg.name}. The PG manager will verify your documents
            and assign your room.
          </p>
          <div className="mt-5 rounded-xl border hairline bg-[#f8f9fb] p-4 text-[13px]">
            <div className="text-[#71717a]">Reference ID</div>
            <div className="tabular mt-1 break-all font-medium text-[#1c1917]">{submittedId}</div>
          </div>

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={handleResetForm}
              className="transition-surface inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#0d9488] px-4 text-[13px] font-medium text-white hover:bg-[#0f766e]"
            >
              <RotateCcw size={14} strokeWidth={1.5} />
              <span>Submit another</span>
            </button>
            <button
              type="button"
              onClick={handleBack}
              className="transition-surface inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg border hairline bg-[#f8f9fb] px-4 text-[13px] font-medium text-[#1c1917] hover:bg-[#f0fdfa]"
            >
              <ArrowLeft size={14} strokeWidth={1.5} />
              <span>Go back</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-transparent px-4 py-6 sm:py-10">
      <div className="mx-auto max-w-xl">
        <button
          type="button"
          onClick={handleBack}
          className="mb-4 inline-flex items-center gap-1.5 text-[13px] text-[#52525b] hover:text-[#1c1917]"
        >
          <ArrowLeft size={14} strokeWidth={1.5} />
          <span>Back</span>
        </button>

        <div className="rounded-2xl border hairline app-card p-6 sm:p-8">
          <div className="flex items-start gap-3 border-b hairline pb-5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#0d9488] text-white">
              <Building2 size={18} strokeWidth={1.5} />
            </div>
            <div className="min-w-0">
              <h1 className="text-[20px] sm:text-[22px] font-medium leading-tight text-[#1c1917]">
                {pg.name}
              </h1>
              <p className="mt-1 text-[13px] text-[#52525b]">
                {pg.address}
                {pg.city ? `, ${pg.city}` : ''}
              </p>
            </div>
          </div>

          <div className="mt-5">
            <h2 className="text-[16px] font-medium text-[#1c1917]">Resident admission form</h2>
            <p className="mt-1 text-[13px] text-[#71717a]">
              Enter your personal details and upload Aadhaar front and back photos
            </p>
          </div>

          {submitError && (
            <div className="mt-4 rounded-lg border border-[#ef4444]/30 bg-[#ef4444]/10 px-3 py-2 text-[13px] text-[#be123c]">
              {submitError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[#1c1917]">
                  Student full name
                </label>
                <input
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="Full legal name"
                  className="h-10 w-full rounded-lg border hairline bg-[#f8f9fb] px-3 text-[14px] text-[#1c1917] outline-none focus:border-[#fafafa]/40"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[#1c1917]">
                  Mobile number
                </label>
                <input
                  required
                  type="tel"
                  pattern="[0-9]{10,15}"
                  value={form.mobileNumber}
                  onChange={(e) => setForm({ ...form, mobileNumber: e.target.value })}
                  placeholder="10-digit number"
                  className="tabular h-10 w-full rounded-lg border hairline bg-[#f8f9fb] px-3 text-[14px] text-[#1c1917] outline-none focus:border-[#fafafa]/40"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[#1c1917]">
                  Father name
                </label>
                <input
                  required
                  value={form.fatherName}
                  onChange={(e) => setForm({ ...form, fatherName: e.target.value })}
                  placeholder="Father full name"
                  className="h-10 w-full rounded-lg border hairline bg-[#f8f9fb] px-3 text-[14px] text-[#1c1917] outline-none focus:border-[#fafafa]/40"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[#1c1917]">
                  Father mobile number
                </label>
                <input
                  required
                  type="tel"
                  pattern="[0-9]{10,15}"
                  value={form.fatherMobileNumber}
                  onChange={(e) => setForm({ ...form, fatherMobileNumber: e.target.value })}
                  placeholder="10-digit number"
                  className="tabular h-10 w-full rounded-lg border hairline bg-[#f8f9fb] px-3 text-[14px] text-[#1c1917] outline-none focus:border-[#fafafa]/40"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-2">
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#c08497]/35 bg-[#f8f9fb] p-5 text-center hover:border-[#1c1917]/40">
                <Upload size={18} strokeWidth={1.5} className="text-[#52525b]" />
                <span className="mt-2 text-[13px] font-medium text-[#1c1917]">
                  Aadhaar front photo
                </span>
                <span className="mt-1 max-w-full truncate text-[12px] text-[#71717a]">
                  {aadhaarFront ? aadhaarFront.name : 'JPG, PNG or WebP (max 5 MB)'}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => setAadhaarFront(e.target.files?.[0] || null)}
                />
              </label>

              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#c08497]/35 bg-[#f8f9fb] p-5 text-center hover:border-[#1c1917]/40">
                <Upload size={18} strokeWidth={1.5} className="text-[#52525b]" />
                <span className="mt-2 text-[13px] font-medium text-[#1c1917]">
                  Aadhaar back photo
                </span>
                <span className="mt-1 max-w-full truncate text-[12px] text-[#71717a]">
                  {aadhaarBack ? aadhaarBack.name : 'JPG, PNG or WebP (max 5 MB)'}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => setAadhaarBack(e.target.files?.[0] || null)}
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="transition-surface mt-2 h-11 w-full rounded-lg bg-[#0d9488] text-[14px] font-medium text-white hover:bg-[#0f766e] disabled:opacity-50"
            >
              {submitting ? 'Submitting details...' : 'Submit application'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
