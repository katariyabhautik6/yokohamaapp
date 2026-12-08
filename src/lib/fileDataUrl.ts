/**
 * Reads a File as a Data URL (for persistent resume/document storage in LocalStorage
 * when <= 1.5 MB), falling back to an Object URL for oversized files.
 */
export function readFileAsDataUrl(file: File, maxBytes = 1_500_000): Promise<string> {
  if (file.size > maxBytes) {
    return Promise.resolve(URL.createObjectURL(file))
  }
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string' && reader.result.startsWith('data:')) {
        resolve(reader.result)
      } else {
        resolve(URL.createObjectURL(file))
      }
    }
    reader.onerror = () => resolve(URL.createObjectURL(file))
    reader.readAsDataURL(file)
  })
}
