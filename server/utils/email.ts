/**
 * E-poçt göndərmə servisi — provayder interfeysi arxasında.
 * Development mühitində "console" provayderi linki yalnız server
 * loguna yazır. Production-da environment variable-lar vasitəsilə
 * real provayder (SMTP / API əsaslı) qoşulur.
 */

export interface EmailMessage {
  to: string
  subject: string
  text: string
}

export interface EmailProvider {
  send(message: EmailMessage): Promise<void>
}

class ConsoleEmailProvider implements EmailProvider {
  async send(message: EmailMessage): Promise<void> {
    // Yalnız development üçün. Token URL-i burada görünür,
    // production logging-də bu provayder istifadə olunmur.
    console.info(
      `[email:console] to=${message.to} subject="${message.subject}"\n${message.text}`,
    )
  }
}

class NotConfiguredEmailProvider implements EmailProvider {
  async send(): Promise<void> {
    console.error(
      '[email] Production e-poçt provayderi konfiqurasiya edilməyib. NUXT_EMAIL_PROVIDER dəyişənini yoxlayın.',
    )
  }
}

let provider: EmailProvider | null = null

export function getEmailProvider(): EmailProvider {
  if (provider) return provider
  const config = useRuntimeConfig()
  switch (config.emailProvider) {
    case 'console':
      provider = new ConsoleEmailProvider()
      break
    default:
      // Real provayder gələcəkdə buraya qoşulur (məsələn, Resend/SMTP)
      provider = new NotConfiguredEmailProvider()
  }
  return provider
}

export async function sendPasswordResetEmail(to: string, resetUrl: string) {
  const message: EmailMessage = {
    to,
    subject: 'PayTrack — şifrə sıfırlama',
    text: [
      'Salam,',
      '',
      'PayTrack hesabınız üçün şifrə sıfırlama tələbi aldıq.',
      'Şifrənizi yeniləmək üçün bu linkə keçin (link 1 saat etibarlıdır):',
      resetUrl,
      '',
      'Bu tələbi siz etməmisinizsə, bu məktubu nəzərə almayın.',
    ].join('\n'),
  }
  await getEmailProvider().send(message)
}
