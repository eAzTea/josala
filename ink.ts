// Each point packs two 9-bit coordinates into three URL-safe characters. Dots lift the pen.
const digits = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
export const inkLimit = 12000
export const inkWidth = 512, inkHeight = 320

export function inkPoint(x:number, y:number) {
  const n = Math.min(511, Math.max(0, Math.round(x))) * 512 + Math.min(319, Math.max(0, Math.round(y)))
  return digits[n >> 12] + digits[n >> 6 & 63] + digits[n & 63]
}

function point(s:string, i:number) {
  return digits.indexOf(s[i]) * 4096 + digits.indexOf(s[i+1]) * 64 + digits.indexOf(s[i+2])
}

export function validInk(value:unknown):value is string {
  if (typeof value !== 'string' || !value || value.length > inkLimit || /[^A-Za-z0-9._-]/.test(value)) return false
  for (const stroke of value.split('.')) {
    if (!stroke || stroke.length % 3) return false
    for (let i=0; i<stroke.length; i+=3) if ((point(stroke,i) & 511) >= inkHeight) return false
  }
  return true
}

export function inkPath(value:string) {
  if (!validInk(value)) return ''
  return value.split('.').map(stroke => {
    const first = point(stroke,0)
    let x = first >> 9, y = first & 511
    let path = `M${x} ${y}`
    for (let i=3; i<stroke.length; i+=3) {
      const n = point(stroke,i), nx = n >> 9, ny = n & 511
      path += `Q${x} ${y} ${(nx+x)/2} ${(ny+y)/2}`
      x = nx; y = ny
    }
    return path + `L${x} ${y}`
  }).join('')
}
