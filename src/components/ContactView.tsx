import { useState, type FormEvent } from 'react';
import { ContainerHeader } from './ContainerHeader';
import './ContentContainers.css';

const RECIPIENT_USER = 'aromia115';
const RECIPIENT_DOMAIN = 'gmail.com';

function getRecipientEmail(): string {
  return `${RECIPIENT_USER}@${RECIPIENT_DOMAIN}`;
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

const OFFICIAL_CHANNELS = [
  {
    id: 'github',
    label: 'GitHub',
    handle: 'aromia-bhjeon/blog',
    url: 'https://github.com/aromia115-bhjeon/blog',
    desc: '오픈 소스 코드 및 실험 저장소',
  },
  {
    id: 'youtube',
    label: 'YouTube',
    handle: '@VaraStory',
    url: 'https://youtube.com/@VaraStory',
    desc: 'AI 시네마틱 영상 & 음악 아카이브',
  },
];

export function ContactView() {
  const [copied, setCopied] = useState(false);
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(getRecipientEmail());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleOpenMailtoFallback = () => {
    const cleanName = senderName.trim() || '방문자';
    const cleanEmail = senderEmail.trim() || '미입력';
    const cleanSubject = subject.trim() || 'BHJEON AI Blog 문의';
    const cleanBody = [
      `보내는 분: ${cleanName}`,
      `회신받을 이메일: ${cleanEmail}`,
      '',
      message.trim(),
    ].join('\n');

    const mailtoUrl = `mailto:${getRecipientEmail()}?subject=${encodeURIComponent(
      `[BHJEON AI Blog] ${cleanSubject}`,
    )}&body=${encodeURIComponent(cleanBody)}`;
    window.location.href = mailtoUrl;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(false);
    setSubmitError('');

    const cleanName = senderName.trim();
    const cleanEmail = senderEmail.trim();
    const cleanSubject = subject.trim();
    const cleanMessage = message.trim();

    if (!cleanName) {
      setSubmitError('이름 또는 소속을 입력해 주세요.');
      return;
    }
    if (!cleanEmail || !isValidEmail(cleanEmail)) {
      setSubmitError('올바른 회신받을 이메일 주소를 입력해 주세요.');
      return;
    }
    if (cleanEmail.toLowerCase() === getRecipientEmail().toLowerCase()) {
      setSubmitError(
        '수신자 주소와 동일한 이메일은 메일 서버 스팸 필터에 의해 지연·차단될 수 있습니다. 회신받을 본인(다른) 이메일을 입력하거나 아래 "메일 앱으로 바로 보내기"를 이용해 주세요.',
      );
      return;
    }
    if (!cleanSubject) {
      setSubmitError('문의 제목을 입력해 주세요.');
      return;
    }
    if (!cleanMessage) {
      setSubmitError('문의 내용을 입력해 주세요.');
      return;
    }

    setIsSubmitting(true);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 8000);

    try {
      const endpoint = `https://formsubmit.co/ajax/${getRecipientEmail()}`;
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          _replyto: cleanEmail,
          _subject: `[BHJEON AI Blog 문의] ${cleanSubject}`,
          message: cleanMessage,
          _template: 'table',
          _captcha: 'false',
        }),
        signal: controller.signal,
      });

      const rawText = await response.text().catch(() => '');
      let data: { success?: boolean | string; message?: string } | null = null;
      if (rawText) {
        try {
          data = JSON.parse(rawText) as { success?: boolean | string; message?: string };
        } catch {
          data = null;
        }
      }

      if (!response.ok || data?.success === false || data?.success === 'false') {
        throw new Error(
          data?.message || `메일 전송 서버 응답 오류 (HTTP ${response.status})`,
        );
      }

      setSubmitted(true);
      setSenderName('');
      setSenderEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      const isTimeout =
        controller.signal.aborted ||
        (err instanceof DOMException && err.name === 'AbortError');
      const reason = isTimeout
        ? '메일 전송 서버 응답 시간(8초) 초과'
        : err instanceof Error && err.message
          ? err.message
          : '네트워크 연결 또는 메일 전송 서비스 응답 오류';
      setSubmitError(
        `메일 전송에 실패했습니다 (${reason}). 아래 버튼으로 메일 앱에서 바로 보내실 수 있습니다.`,
      );
    } finally {
      window.clearTimeout(timeoutId);
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="menu-container-section">
      <div className="container">
        <ContainerHeader menu="Contact" />

        <div className="contact-hub-grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <article className="contact-card">
              <span className="section-eyebrow">Direct E-mail</span>
              <h2 style={{ margin: 0, fontSize: '1.2rem' }}>이메일 원클릭 복사</h2>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                강의, AI 프로젝트 협업 또는 기술 자문 문의는 아래 버튼으로 이메일 주소를 복사해
                보내실 수 있습니다.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
                <code
                  style={{
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--bg-subtle)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.88rem',
                  }}
                >
                  {`${RECIPIENT_USER} [at] ${RECIPIENT_DOMAIN}`}
                </code>
                <button type="button" className="btn-primary" onClick={handleCopyEmail}>
                  {copied ? '복사 완료 ✓' : '이메일 복사'}
                </button>
              </div>
            </article>

            <article className="contact-card">
              <span className="section-eyebrow">Official Channels</span>
              <h2 style={{ margin: 0, fontSize: '1.2rem' }}>공식 채널</h2>
              <div className="contact-channels-grid">
                {OFFICIAL_CHANNELS.map((ch) => (
                  <a
                    key={ch.id}
                    href={ch.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="footer-link-card"
                  >
                    <span className="footer-link-label">
                      {ch.label} ({ch.handle}) ↗
                    </span>
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      {ch.desc}
                    </span>
                  </a>
                ))}
              </div>
            </article>
          </div>

          <article className="contact-card">
            <span className="section-eyebrow">Quick Inquiry</span>
            <h2 style={{ margin: 0, fontSize: '1.2rem' }}>간단한 문의 남기기</h2>
            <form className="modal-form" onSubmit={handleSubmit} noValidate>
              <div className="form-field">
                <label htmlFor="contact-name" className="form-label">
                  이름 / 소속
                </label>
                <input
                  id="contact-name"
                  type="text"
                  className="form-input"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="홍길동 / OO연구소"
                  disabled={isSubmitting}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="contact-email" className="form-label">
                  회신받을 이메일
                </label>
                <input
                  id="contact-email"
                  type="email"
                  className="form-input"
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  placeholder="reply@example.com"
                  disabled={isSubmitting}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="contact-subject" className="form-label">
                  문의 제목
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  className="form-input"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="협업, 강의 또는 프로젝트 문의 제목"
                  disabled={isSubmitting}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="contact-msg" className="form-label">
                  문의 내용
                </label>
                <textarea
                  id="contact-msg"
                  className="form-textarea"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="문의하실 내용을 입력해 주세요"
                  disabled={isSubmitting}
                  required
                />
              </div>

              {submitted && (
                <p
                  role="status"
                  style={{
                    margin: 0,
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--status-bg)',
                    color: 'var(--status-text)',
                    fontSize: '0.86rem',
                    fontWeight: 600,
                  }}
                >
                  문의가 정상적으로 전송되었습니다. 확인 후 빠르게 회신드리겠습니다.
                </p>
              )}

              {submitError && (
                <div
                  role="alert"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'rgba(220, 38, 38, 0.1)',
                    border: '1px solid rgba(220, 38, 38, 0.35)',
                  }}
                >
                  <p className="form-error" style={{ margin: 0 }}>
                    {submitError}
                  </p>
                  <div>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={handleOpenMailtoFallback}
                    >
                      메일 앱으로 바로 보내기 ↗
                    </button>
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
                <button type="submit" className="btn-primary" disabled={isSubmitting}>
                  {isSubmitting ? '전송 중...' : '문의 보내기'}
                </button>
              </div>
            </form>
          </article>
        </div>
      </div>
    </section>
  );
}
