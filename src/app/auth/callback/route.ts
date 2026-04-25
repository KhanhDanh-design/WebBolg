import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  // nếu "next" được truyền vào, hãy sử dụng nó làm URL chuyển hướng
  const next = searchParams.get('next') ?? '/'

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      const forwardedHost = request.headers.get('x-forwarded-host') // host gốc từ reverse proxy
      const isLocalEnv = process.env.NODE_ENV === 'development'
      if (isLocalEnv) {
        // không cần x-forwarded-host trong môi trường phát triển
        return NextResponse.redirect(`${origin}${next}`)
      } else if (forwardedHost) {
        return NextResponse.redirect(`https://${forwardedHost}${next}`)
      } else {
        return NextResponse.redirect(`${origin}${next}`)
      }
    }
  }

  // Trở lại trang lỗi với một số hướng dẫn
  return NextResponse.redirect(`${origin}/login?message=Could not authenticate user`)
}
