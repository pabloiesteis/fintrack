/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL base de la API NestJS, por ejemplo http://localhost:3000/api */
  readonly VITE_API_URL?: string;
  /** "false" para usar la API real; por defecto se usan datos mock. */
  readonly VITE_USE_MOCKS?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
