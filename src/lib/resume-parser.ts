import * as pdfjsLib from 'pdfjs-dist'

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString()

export async function parsePDF(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer()
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
  const pages: string[] = []

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i)
    const content = await page.getTextContent()
    const strings = content.items
      .filter((item): item is Extract<typeof item, { str: string }> => 'str' in item)
      .map(item => (item as { str: string }).str)
    pages.push(strings.join(' '))
  }

  return pages.join('\n\n')
}

export async function parseDOCX(file: File): Promise<string> {
  const mammoth = await import('mammoth')
  const arrayBuffer = await file.arrayBuffer()
  const result = await mammoth.extractRawText({ arrayBuffer })
  return result.value
}

export async function parseTXT(file: File): Promise<string> {
  return file.text()
}

export async function parseResume(file: File): Promise<string> {
  const ext = file.name.split('.').pop()?.toLowerCase()

  switch (ext) {
    case 'pdf':
      return parsePDF(file)
    case 'docx':
    case 'doc':
      return parseDOCX(file)
    case 'txt':
      return parseTXT(file)
    default:
      throw new Error(`Unsupported file type: .${ext}. Please upload PDF, DOCX, or TXT files.`)
  }
}