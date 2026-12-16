const trimEnd = (value: string) => value.replace(/\/+$/, '')

export const publicOrigin = () => trimEnd(import.meta.env.VITE_PUBLIC_ORIGIN || location.origin)

export const roomUrl = (code: string) => `${publicOrigin()}/#room=${code}`
