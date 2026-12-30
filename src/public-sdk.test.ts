import { expect, it } from 'vitest';
import { experimental_scanPublicSdkOnly } from '@get-bb/plugin-sdk/testing';
import { fileURLToPath } from 'node:url';
it('uses only public SDK and declared external packages', () => {
  const result = experimental_scanPublicSdkOnly(fileURLToPath(new URL('..', import.meta.url)), {
    allow: [/^@get-bb\/plugin(?:\/(?:app|host|server|ui|process|testing(?:\/host)?|bb-only\/testing(?:\/app)?|provider-bridge(?:\/testing)?))?$/,
      /^@get-bb\/plugins\/provider-usage$/,/^(?:react|react-dom)(?:\/|$)/, /^@testing-library\//,
      /^@radix-ui\/react-(?:slot|checkbox|label|radio-group)$/,
      /^(?:class-variance-authority|clsx|tailwind-merge)$/, /^@anthropic-ai\//, /^@modelcontextprotocol\//, /^vitest(?:\/|$)/,
      /^@get-bb\/plugin-sdk\/(?:process|testing(?:\/host)?|provider-bridge\/testing)$/],
  });
  expect(result.violations).toEqual([]);
  expect(result.privateDependencies).toEqual([]);
});
