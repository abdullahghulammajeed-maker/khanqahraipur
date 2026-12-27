import { readPdf } from '../../../lib/local-archive.mjs'

export async function GET(request, { params }) {
  const { name } = await params
  const data = readPdf(name)
  return data ? new Response(data, { headers: {
    'Content-Type': 'application/pdf',
    'Content-Disposition': 'inline',
    'Content-Security-Policy': "sandbox"
  } }) : new Response(null, {status: 404})
}
