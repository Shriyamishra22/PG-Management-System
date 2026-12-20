import { useEffect, useState } from 'react';
import api from '../services/api';

export default function SecureKycImage({ tenantId, side, alt }) {
  const [src, setSrc] = useState(null);
  const [error, setError] = useState(false);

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
    <a
      href={src}
      target="_blank"
      rel="noreferrer"
      className="block overflow-hidden rounded-lg border hairline bg-white/85"
    >
      <img src={src} alt={alt} className="h-36 w-full object-cover" />
    </a>
  );
}
