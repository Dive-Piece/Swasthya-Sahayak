'use client';

import { useState, useEffect } from 'react';

type ClientOnlyDateProps = {
  date: Date | undefined;
};

export function ClientOnlyDate({ date }: ClientOnlyDateProps) {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    // Render a placeholder or nothing on the server
    // to prevent the mismatch.
    return <span>Loading...</span>;
  }

  return <span>{date ? date.toLocaleDateString() : 'No date selected'}</span>;
}
