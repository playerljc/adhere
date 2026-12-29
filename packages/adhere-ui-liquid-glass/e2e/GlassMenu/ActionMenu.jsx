import React from 'react';

import { GlassMenu, GlassMenuContent, GlassMenuTrigger } from '../../es';

export default function ActionMenu({ label, children, result }) {
  return (
    <>
      <GlassMenu>
        <GlassMenuTrigger>{label}</GlassMenuTrigger>
        <GlassMenuContent align="center">{children}</GlassMenuContent>
      </GlassMenu>
      <output className="lg-result">{result}</output>
    </>
  );
}
