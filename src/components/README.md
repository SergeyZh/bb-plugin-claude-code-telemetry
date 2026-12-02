# Vendored BB UI

The UI components here and `src/lib/utils.ts` come from the registry JSON at
[get-bb/bb@4dcced5e6fdaf64ad5aa792c5131b120bae0dca0](https://github.com/get-bb/bb/tree/4dcced5e6fdaf64ad5aa792c5131b120bae0dca0/packages/plugin-registry/r).
MIT, Copyright (c) 2026 Michael Yong. See the repository LICENSE.

The root registry item is `mcp-elicitation-form`; its registry dependency graph
includes button, icon, mcp-elicitation-field, checkbox, input, label, radio-group,
motion, coarse-pointer-sizing, and utils. Files retain the registry's relative
imports. The form imports its pure parser/validator from the local exact-source
SDK compatibility module so the installed older build shim can compile it.

When syncing, compare these files against that exact registry source before
updating. Preserve the local validator import and standalone dependency split;
do not introduce `@bb/shared-ui` or workspace path mappings.
