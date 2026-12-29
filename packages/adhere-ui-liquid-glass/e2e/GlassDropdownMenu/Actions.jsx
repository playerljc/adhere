import React from 'react';

import { GlassDropdownMenu, GlassDropdownMenuContent, GlassDropdownMenuTrigger } from '../../es';

export default function Actions({ children, label }) {
  return (
    <GlassDropdownMenu>
      <GlassDropdownMenuTrigger>{label}</GlassDropdownMenuTrigger>
      <GlassDropdownMenuContent>{children}</GlassDropdownMenuContent>
    </GlassDropdownMenu>
  );
}
