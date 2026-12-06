import { useState, type FormEvent } from 'react';
import { ContainerHeader } from './ContainerHeader';
import './ContentContainers.css';

const CONTACT_EMAIL = 'aromia115@gmail.com';

const OFFICIAL_CHANNELS = [
  {
    id: 'github',
    label: 'GitHub',
    handle: 'aromia-bhjeon/blog-01',
    url: 'https://github.com/aromia-bhjeon/blog-01',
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
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!senderName.trim() || !senderEmail.trim() || !message.trim()) return;
    setSubmitted(true);
    setSenderName('');
    setSenderEmail('');
    setMessage('');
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
                  {CONTACT_EMAIL}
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
            <form className="modal-form" onSubmit={handleSubmit}>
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
                  문의가 접수되었습니다. 확인 후 빠르게 회신드리겠습니다.
                </p>
              )}

              <div>
                <button type="submit" className="btn-primary">
                  문의 보내기
                </button>
              </div>
            </form>
          </article>
        </div>
      </div>
    </section>
  );
}
