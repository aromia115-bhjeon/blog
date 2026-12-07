import { useState, type FormEvent } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import './Modal.css';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const LOCAL_ADMIN_EMAIL = 'aromia115@gmail.com';
const LOCAL_ADMIN_PASSWORD = '!Gallery88';

export function AuthModal({ isOpen, onClose, onSuccess }: AuthModalProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setError('이메일 주소와 비밀번호를 입력해 주세요.');
      return;
    }

    if (isSupabaseConfigured && supabase) {
      setIsSubmitting(true);
      try {
        const { error: authError } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (authError) {
          setError(`로그인 실패: ${authError.message}`);
          return;
        }
        setEmail('');
        setPassword('');
        onSuccess();
      } catch (err) {
        setError(
          `로그인 중 오류가 발생했습니다: ${err instanceof Error ? err.message : '네트워크 오류'}`,
        );
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    if (cleanEmail === LOCAL_ADMIN_EMAIL && password === LOCAL_ADMIN_PASSWORD) {
      setEmail('');
      setPassword('');
      onSuccess();
    } else {
      setError('이메일 주소 또는 비밀번호가 올바르지 않습니다.');
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="auth-modal-title">
      <div className="modal-panel">
        <div className="modal-header">
          <div>
            <h2 id="auth-modal-title" className="modal-title">
              운영자 인증
            </h2>
            <p className="modal-subtitle">
              {isSupabaseConfigured
                ? 'Supabase 관리자 계정(e-mail / password)으로 로그인하면 작성·수정·삭제가 활성화됩니다.'
                : '카드를 추가·수정·삭제하려면 운영자 e-mail address와 password를 입력하세요.'}
            </p>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="인증 창 닫기"
          >
            ✕
          </button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="auth-email" className="form-label">
              E-mail Address
            </label>
            <input
              id="auth-email"
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              required
              autoFocus
            />
          </div>

          <div className="form-field">
            <label htmlFor="auth-password" className="form-label">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="비밀번호 입력"
              required
            />
          </div>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          <div className="modal-actions">
            <div className="modal-actions-right">
              <button type="button" className="btn-secondary" onClick={onClose}>
                취소
              </button>
              <button type="submit" className="btn-primary" disabled={isSubmitting}>
                {isSubmitting ? '로그인 중...' : '인증 확인'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
