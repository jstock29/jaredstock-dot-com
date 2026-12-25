import React from 'react';
import { Box, ButtonBase, FormLabel, Tooltip, Typography } from '@mui/material';

// The site's own colours, so picking one never means hunting for a hex code.
export const SITE_COLORS = {
  navy: '#09306B',
  navyLight: '#4F83D1',
  navySuperLight: '#93AFD9',
  gold: '#BAA22B',
  goldLight: '#D5C471',
  goldSuperLight: '#DDD7B7',
  warning: '#DE946A',
};

export const isHex = (value) => /^#[0-9a-f]{6}$/i.test(value || '');

// What a stored value looks like: a named option's swatch, or the custom hex itself.
export function swatchFor(value, options) {
  if (isHex(value)) return value;
  return options.find((o) => o.value === value)?.swatch;
}

export function Swatch({ color, size = 16 }) {
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-block', width: size, height: size, borderRadius: '50%', flexShrink: 0,
        backgroundColor: color || 'transparent', border: '1px solid rgba(0, 0, 0, 0.15)', verticalAlign: 'middle',
      }}
    />
  );
}

// A row of site-colour swatches, plus a custom colour from the system picker.
// Named options store their name (what the public site already reads); a custom one stores its hex.
export default function ColorField({ label, value, onChange, options }) {
  const custom = isHex(value) ? value : '';
  const ring = (selected) => ({
    width: 40, height: 40, borderRadius: '50%', position: 'relative',
    outline: selected ? '2px solid' : 'none', outlineColor: 'text.primary', outlineOffset: 2,
  });

  return (
    <Box component="fieldset" sx={{ border: 0, m: 0, p: 0, minWidth: 0 }}>
      <FormLabel component="legend" sx={{ fontSize: 13, mb: 1 }}>{label}</FormLabel>
      <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', alignItems: 'center' }}>
        {options.map((o) => (
          <Tooltip key={o.value} title={o.label}>
            <ButtonBase
              onClick={() => onChange(o.value)}
              aria-label={o.label}
              aria-pressed={value === o.value}
              sx={{ ...ring(value === o.value), backgroundColor: o.swatch, border: '1px solid rgba(0, 0, 0, 0.15)' }}
            />
          </Tooltip>
        ))}
        <Tooltip title="Custom colour">
          <ButtonBase
            component="label"
            aria-label="Custom colour"
            sx={{
              ...ring(Boolean(custom)),
              border: '1px dashed rgba(0, 0, 0, 0.4)',
              background: custom || 'conic-gradient(#e66, #ec6, #6c6, #6ce, #66e, #c6e, #e66)',
            }}
          >
            <input
              type="color"
              value={custom || SITE_COLORS.navy}
              onChange={(e) => onChange(e.target.value)}
              style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer', width: '100%', height: '100%' }}
            />
          </ButtonBase>
        </Tooltip>
      </Box>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.75 }}>
        {custom ? `Custom ${custom}` : options.find((o) => o.value === value)?.label || 'None picked'}
      </Typography>
    </Box>
  );
}
