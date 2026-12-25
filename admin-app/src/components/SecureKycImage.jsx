import { useEffect, useState } from 'react';
import api from '../services/api';

export default function SecureKycImage({ tenantId, side, alt }) {
  const [src, setSrc] = useState(null);
  const [error, setError] = useState(false);
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    let active = true;
    let objectUrl = null;

    api
      .get(`/admin/tenants/${tenantId}/kyc/${side}`, { responseType: 'blob' })
      .then((res) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(res.data);
        setSrc(objectUrl);
      })
      .catch(() => {
        if (active) setError(true);
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [tenantId, side]);

  if (error) {
    return (
      <div className="flex h-36 items-center justify-center rounded-lg border hairline bg-white/85 text-[12px] text-[#7a6b73]">
        Document unavailable
      </div>
    );
  }

  if (!src) {
    return (
      <div className="flex h-36 items-center justify-center rounded-lg border hairline bg-white/85 text-[12px] text-[#7a6b73]">
        Loading document...
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setZoomed(true)}
        className="block w-full overflow-hidden rounded-lg border hairline bg-white p-1 hover:border-[#0d9488]"
        title="Click to view full image"
      >
        <img src={src} alt={alt} className="h-24 w-full object-contain" />
      </button>

      {zoomed && (
        <div
          onClick={() => setZoomed(false)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] max-w-[95vw] rounded-xl bg-white p-2 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setZoomed(false)}
              className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#1c1917] text-xs font-bold text-white shadow"
            >
              ✕
            </button>
            <img
              src={src}
              alt={alt}
              className="max-h-[85vh] max-w-[90vw] rounded-lg object-contain"
            />
          </div>
        </div>
      )}
    </>
  );
}
