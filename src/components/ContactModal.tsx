import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { X, Send, CheckCircle2, MapPin, ShieldCheck, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { isWpMode, wpRestUrl } from '../config/wp';

type Status = 'idle' | 'sending' | 'success' | 'error';

const EMPTY_FORM = { name: '', email: '', phone: '', message: '', website: '' };

const inputClass =
  'w-full px-4 py-3 rounded-xl bg-neutral-50 border border-neutral-200 text-neutral-900 text-base sm:text-sm placeholder:text-neutral-400 focus:outline-none focus:border-[#2596be] focus:ring-2 focus:ring-[#2596be]/20 focus:bg-white transition-colors';
const labelClass = 'block text-xs font-semibold text-neutral-700 mb-1.5';

export const ContactModal: React.FC = () => {
  const { isContactModalOpen, closeContactModal } = useApp();
  const { t, language } = useLanguage();
  const [status, setStatus] = useState<Status>('idle');
  const [gdprConsent, setGdprConsent] = useState(false);
  const [showConsentHint, setShowConsentHint] = useState(false);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const nameInputRef = useRef<HTMLInputElement>(null);

  const handleClose = () => {
    if (status === 'success') {
      setFormData(EMPTY_FORM);
      setGdprConsent(false);
    }
    if (status !== 'sending') setStatus('idle');
    setShowConsentHint(false);
    closeContactModal();
  };

  // Escape closes the dialog; the page behind does not scroll while it is open
  useEffect(() => {
    if (!isContactModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    document.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    nameInputRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [isContactModalOpen, status]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gdprConsent) {
      setShowConsentHint(true);
      return;
    }
    setStatus('sending');
    try {
      if (isWpMode) {
        // The WordPress child theme emails the inquiry (endpoint in functions.php)
        const res = await fetch(wpRestUrl('jmb/v1/contact'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            message: formData.message,
            consent: true,
            language,
            page: window.location.href,
            website: formData.website,
          }),
        });
        if (!res.ok) throw new Error(`Contact request failed: ${res.status}`);
      }
      setStatus('success');
      try {
        confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
      } catch {
        // decorative only
      }
    } catch (err) {
      console.error('Error sending the contact form', err);
      setStatus('error');
    }
  };

  if (!isContactModalOpen) return null;

  return (
    <div
      id="contact-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
      data-lenis-prevent
      className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center sm:p-6"
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        onClick={handleClose}
        className="absolute inset-0 bg-black/70"
      />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="relative w-full max-w-5xl max-h-[94vh] sm:max-h-[90vh] bg-white text-neutral-900 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-y-auto overscroll-contain lg:overflow-hidden grid grid-cols-1 lg:grid-cols-5"
      >
        <button
          id="contact-modal-close"
          onClick={handleClose}
          aria-label={t('contactForm.closeBtn')}
          className="fixed sm:absolute top-[calc(6vh+0.75rem)] sm:top-4 right-4 rtl:right-auto rtl:left-4 z-20 w-10 h-10 sm:w-9 sm:h-9 rounded-full bg-white/90 sm:bg-neutral-900/10 shadow sm:shadow-none hover:bg-neutral-900/20 text-neutral-700 flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Brand panel: on phones only the heading and the first paragraph, so the form stays close */}
        <div className="lg:col-span-2 lg:max-h-[90vh] lg:overflow-y-auto bg-gradient-to-b from-[#0c1e27] to-[#10303e] text-white px-6 py-6 sm:px-8 lg:py-8 flex flex-col justify-between gap-5">
          <div>
            <img
              src="https://club.justmebenltd.uk/images/logo.png"
              alt="JUSTMEBEN LTD"
              className="h-9 w-auto object-contain mb-4"
              onError={(e) => {
                (e.currentTarget as HTMLElement).style.display = 'none';
              }}
            />
            <span className="block text-[11px] uppercase tracking-widest text-[#63cbf0] font-semibold mb-2">
              {t('contactForm.eyebrow')}
            </span>
            <h3 id="contact-modal-title" className="text-xl sm:text-2xl lg:text-[22px] font-normal tracking-tight leading-snug">
              {t('contactForm.formTitle')}
            </h3>
            <div className="mt-3 space-y-2.5 text-sm lg:text-[13px] text-white/75 font-light leading-relaxed">
              <p>{t('contactForm.formDesc')}</p>
              <p className="hidden sm:block">{t('contactForm.formDesc2')}</p>
              <p className="hidden sm:block">{t('contactForm.formDesc3')}</p>
            </div>
          </div>

          <div className="hidden sm:block space-y-2.5 text-xs text-white/80">
            <p className="text-[#63cbf0] font-semibold tracking-wide">{t('contactForm.formValues')}</p>
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#2596be] shrink-0 mt-px" />
              <span className="leading-relaxed">{t('contactForm.confidential')}</span>
            </div>
            <div className="pt-2.5 mt-2.5 border-t border-white/15 flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#2596be] shrink-0 mt-0.5" />
              <span dir="ltr" className="leading-relaxed">
                <span className="font-semibold text-white">JUSTMEBEN LTD</span>
                <br />
                590 Kingston Road, SW20 8DN, London, United Kingdom
              </span>
            </div>
          </div>
        </div>

        {/* Form / confirmation */}
        <div className="lg:col-span-3 lg:max-h-[90vh] overflow-y-auto px-6 py-6 sm:px-8 sm:py-8">
          {status === 'success' ? (
            <div id="contact-modal-success" className="h-full min-h-[320px] flex flex-col items-center justify-center text-center space-y-5">
              <div className="w-16 h-16 rounded-full bg-[#2596be]/15 text-[#2596be] flex items-center justify-center">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h3 className="text-2xl font-normal tracking-tight text-neutral-900">{t('contactForm.successTitle')}</h3>
              <p className="text-sm text-neutral-600 max-w-sm font-light leading-relaxed">
                {t('contactForm.successMessage')
                  .replace('{name}', formData.name.trim())
                  .replace('{email}', formData.email.trim())}
              </p>
              <button
                onClick={handleClose}
                className="px-6 py-2.5 rounded-full bg-[#2596be] text-white text-sm font-semibold hover:bg-[#1d7b9c] transition-colors cursor-pointer"
              >
                {t('contactForm.closeBtn')}
              </button>
            </div>
          ) : (
            <form id="contact-modal-form" onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-name" className={labelClass}>
                    {t('contactForm.formNameLabel')} <span className="text-[#2596be]">*</span>
                  </label>
                  <input
                    ref={nameInputRef}
                    id="contact-name"
                    type="text"
                    required
                    autoComplete="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder={t('contactForm.formNamePlaceholder')}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className={labelClass}>
                    {t('contactForm.formEmailLabel')} <span className="text-[#2596be]">*</span>
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder={t('contactForm.formEmailPlaceholder')}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-phone" className={labelClass}>
                  {t('contactForm.formPhoneLabel')} <span className="text-[#2596be]">*</span>
                </label>
                <input
                  id="contact-phone"
                  type="tel"
                  required
                  autoComplete="tel"
                  inputMode="tel"
                  pattern="[0-9+\(\)\s.\-]{6,25}"
                  maxLength={25}
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder={t('contactForm.formPhonePlaceholder')}
                  className={inputClass}
                  dir="ltr"
                />
              </div>

              <div>
                <label htmlFor="contact-message" className={labelClass}>
                  {t('contactForm.formMessageLabel')} <span className="text-[#2596be]">*</span>
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  maxLength={5000}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder={t('contactForm.formMessagePlaceholder')}
                  className={`${inputClass} resize-none`}
                />
              </div>

              {/* Honeypot: hidden from people, filled in by bots */}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={formData.website}
                onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                className="hidden"
              />

              <label className="flex items-start gap-3 cursor-pointer pt-1">
                <input
                  id="contact-consent"
                  type="checkbox"
                  checked={gdprConsent}
                  onChange={(e) => {
                    setGdprConsent(e.target.checked);
                    setShowConsentHint(false);
                  }}
                  className="mt-0.5 w-4 h-4 accent-[#2596be] cursor-pointer shrink-0"
                />
                <span className="text-[11px] text-neutral-500 leading-relaxed">{t('contactForm.gdprConsent')}</span>
              </label>

              {(showConsentHint || status === 'error') && (
                <div
                  id="contact-modal-alert"
                  role="alert"
                  className="flex items-start gap-2 px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-px" />
                  <span>{status === 'error' ? t('contactForm.errorMessage') : t('contactForm.consentRequired')}</span>
                </div>
              )}

              <button
                id="contact-modal-submit"
                type="submit"
                disabled={status === 'sending'}
                className="w-full flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#2596be] text-white font-semibold text-sm hover:bg-[#1d7b9c] transition-colors shadow-lg shadow-[#2596be]/20 disabled:opacity-60 disabled:cursor-wait cursor-pointer"
              >
                <span>{status === 'sending' ? t('contactForm.sending') : t('contactForm.submitBtn')}</span>
                <Send className="w-4 h-4 rtl:-scale-x-100" />
              </button>
            </form>
          )}
        </div>
      </motion.div>
    </div>
  );
};
