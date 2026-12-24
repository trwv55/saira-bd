/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_WIFE_EMAIL: string
  readonly VITE_HUSBAND_EMAIL: string
  readonly VITE_EMAILJS_SERVICE_ID: string
  readonly VITE_EMAILJS_TEMPLATE_ID: string
  readonly VITE_EMAILJS_PUBLIC_KEY: string
  readonly VITE_VOUCHER_AMOUNT: string
  readonly VITE_SHOW_CODE_IN_CONSOLE: string
  readonly VITE_SEND_EMAIL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
