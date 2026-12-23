import { useEffect, useImperativeHandle, useRef, useState } from 'react';
import CuriexLogo from './CuriexLogo.jsx';
import { closeTopLayer } from '../utils/topLayerAnimation.js';
import { WOMEN_TRACKS } from '../data/eventData.js';

const SHORT_TRACK_NAMES = {
  'womens-health': 'Women’s Health & Maternal Care',
  'personal-safety': 'Personal Safety & Emergency',
  'workplace-equity': 'Workplace Equity & Assistive Tech',
  'mental-wellbeing': 'Mental Wellbeing & Caregiver Aid',
  'rural-empowerment': 'Rural & Digital Inclusion',
};

const TRACK_OPTIONS = WOMEN_TRACKS.map((t) => ({
  value: t.id,
  code: t.numeral.replace('TRACK ', ''),
  shortTitle: SHORT_TRACK_NAMES[t.id] || t.title,
  title: t.title,
}));

const MODE_OPTIONS = [
  { value: 'individual', label: 'Individual' },
  { value: 'team', label: 'Team (3–4)' },
];

const INITIAL_FORM = {
  name: '',
  email: '',
  phone: '',
  institution: '',
  ieeeId: '',
  mode: 'individual',
  track: WOMEN_TRACKS[0].id,
  teamName: '',
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+\d][\d\s()-]{7,18}$/;
const IEEE_ID_RE = /^\d{6,10}$/;

function validateField(field, value, mode) {
  const trimmed = (value || '').trim();
  switch (field) {
    case 'name':
      if (!trimmed) return 'Please enter your full name.';
      if (trimmed.length < 2) return 'Full name must be at least 2 characters.';
      return '';
    case 'email':
      if (!trimmed) return 'Please enter your email address.';
      if (!EMAIL_RE.test(trimmed)) return 'Enter a valid email address.';
      return '';
    case 'phone':
      if (!trimmed) return 'Please enter a contact phone number.';
      if (!PHONE_RE.test(trimmed)) return 'Enter a valid phone number.';
      return '';
    case 'institution':
      if (!trimmed) return 'Please enter your college or organization.';
      return '';
    case 'ieeeId':
      if (trimmed && !IEEE_ID_RE.test(trimmed)) return 'IEEE ID should be 6–10 digits.';
      return '';
    case 'teamName':
      if (mode === 'team' && !trimmed) return 'Please enter your team name.';
      if (mode === 'team' && trimmed.length < 2) return 'Team name must be at least 2 characters.';
      return '';
    default:
      return '';
  }
}

const STEP1_FIELDS = ['name', 'email', 'phone', 'institution', 'ieeeId'];

/**
 * Calm 2-step Delegate Pass registration modal (<dialog closedby="any">):
 * Step 1: Delegate Details (5 spacious full-width inputs)
 * Step 2: Buildathon Entry (Participation mode + clean 5-track selector)
 * Fits comfortably inside every mobile & desktop viewport with zero crowding.
 */
export default function RegisterModal({ ref }) {
  const dialogRef = useRef(null);
  const formRef = useRef(null);

  const [step, setStep] = useState(1);
  const [form, setForm] = useState(INITIAL_FORM);
  const [dirtyFields, setDirtyFields] = useState({});
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);

  useImperativeHandle(ref, () => ({
    open: (options = {}) => {
      const dialog = dialogRef.current;
      if (!dialog) return;
      dialog.removeAttribute('data-closing');
      if (options?.trackId && WOMEN_TRACKS.some((t) => t.id === options.trackId)) {
        setForm((prev) => ({ ...prev, track: options.trackId }));
      }
      setStep(1);
      setSubmittedData(null);
      setErrors({});
      setDirtyFields({});
      setIsSubmitting(false);
      dialog.showModal();
    },
  }));

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      dialog.removeAttribute('data-closing');
      setIsSubmitting(false);
    };

    const handleCancel = (event) => {
      if (event.cancelable) {
        event.preventDefault();
        closeTopLayer(dialog, 'cancel');
      }
    };

    dialog.addEventListener('close', handleClose);
    dialog.addEventListener('cancel', handleCancel);

    let handleBackdropClick = null;
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      handleBackdropClick = (event) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const isDialogContent =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width;
        if (isDialogContent) return;
        closeTopLayer(dialog);
      };
      dialog.addEventListener('click', handleBackdropClick);
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('cancel', handleCancel);
      if (handleBackdropClick) {
        dialog.removeEventListener('click', handleBackdropClick);
      }
    };
  }, []);

  const updateField = (field) => (event) => {
    const nextValue = event.target.value;
    setForm((prev) => {
      const updated = { ...prev, [field]: nextValue };
      if (field === 'mode' && nextValue !== 'team') {
        setErrors((errPrev) => ({ ...errPrev, teamName: '' }));
      }
      return updated;
    });

    if (nextValue.trim().length > 0) {
      setDirtyFields((prev) => ({ ...prev, [field]: true }));
    }

    if (errors[field]) {
      const nextErr = validateField(field, nextValue, field === 'mode' ? nextValue : form.mode);
      if (!nextErr) {
        setErrors((prev) => ({ ...prev, [field]: '' }));
      }
    }
  };

  const handleBlur = (field) => (event) => {
    const val = event.target.value;
    if (!dirtyFields[field] && !val.trim()) return;
    const msg = validateField(field, val, form.mode);
    setErrors((prev) => ({ ...prev, [field]: msg }));
  };

  const focusField = (field) => {
    const idMap = {
      name: 'reg-name',
      email: 'reg-email',
      phone: 'reg-phone',
      institution: 'reg-institution',
      ieeeId: 'reg-ieee',
      teamName: 'reg-team-name',
    };
    formRef.current?.querySelector(`#${idMap[field]}`)?.focus();
  };

  const handleNextStep = () => {
    const nextErrors = {};
    let firstInvalid = null;
    for (const f of STEP1_FIELDS) {
      const msg = validateField(f, form[f], form.mode);
      if (msg) {
        nextErrors[f] = msg;
        if (!firstInvalid) firstInvalid = f;
      }
    }
    if (firstInvalid) {
      setErrors((prev) => ({ ...prev, ...nextErrors }));
      focusField(firstInvalid);
      return;
    }
    setStep(2);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    if (step === 1) {
      handleNextStep();
      return;
    }

    if (form.mode === 'team') {
      const msg = validateField('teamName', form.teamName, form.mode);
      if (msg) {
        setErrors((prev) => ({ ...prev, teamName: msg }));
        focusField('teamName');
        return;
      }
    }

    setIsSubmitting(true);
    const trackObj = TRACK_OPTIONS.find((t) => t.value === form.track) || TRACK_OPTIONS[0];
    setSubmittedData({
      passCode: `CX-${String(Math.floor(1000 + Math.random() * 9000))}`,
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      institution: form.institution.trim(),
      ieeeId: form.ieeeId.trim() || 'Non-Member / Guest',
      mode: form.mode,
      teamName: form.teamName.trim(),
      trackObj,
    });
    setForm(INITIAL_FORM);
    setErrors({});
    setDirtyFields({});
    setIsSubmitting(false);
  };

  return (
    <dialog
      ref={dialogRef}
      id="register-dialog"
      className="modal-dialog"
      data-lenis-prevent
      {...{ closedby: 'any' }}
      aria-labelledby="register-dialog-title"
    >
      <div className="dialog-shell">
        <header className="dialog-header">
          <div className="dialog-header__copy">
            <h2 id="register-dialog-title">
              Reserve your <em>seat.</em>
            </h2>
            {!submittedData && (
              <div className="reg-stepper" aria-label={`Step ${step} of 2`}>
                <button
                  type="button"
                  className={`reg-step ${step === 1 ? 'is-active' : 'is-done'}`}
                  onClick={() => setStep(1)}
                >
                  <span className="reg-step__num">01</span>
                  <span>Details</span>
                </button>
                <span className="reg-step__line" aria-hidden="true"></span>
                <button
                  type="button"
                  className={`reg-step ${step === 2 ? 'is-active' : ''}`}
                  onClick={handleNextStep}
                >
                  <span className="reg-step__num">02</span>
                  <span>Buildathon</span>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            className="dialog-close"
            aria-label="Close registration modal"
            onClick={() => closeTopLayer(dialogRef.current, 'cancel')}
          >
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M3 3L13 13M13 3L3 13"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </header>

        {!submittedData ? (
          <form
            ref={formRef}
            id="curie-register-form"
            className="register-form"
            method="post"
            aria-labelledby="register-dialog-title"
            onSubmit={handleSubmit}
            noValidate
          >
            <div className="dialog-body">
              {step === 1 ? (
                <div key="step-1" className="reg-step-pane panel-enter">
                  <div className="form-row">
                    <label htmlFor="reg-name">
                      Full Name <span className="req-mark" aria-hidden="true">*</span>
                    </label>
                    <input
                      type="text"
                      id="reg-name"
                      name="name"
                      autoComplete="name"
                      enterKeyHint="next"
                      required
                      minLength={2}
                      placeholder="Ananya Nair"
                      aria-invalid={errors.name ? 'true' : undefined}
                      aria-describedby={errors.name ? 'reg-name-err' : undefined}
                      value={form.name}
                      onChange={updateField('name')}
                      onBlur={handleBlur('name')}
                    />
                    {errors.name && (
                      <span id="reg-name-err" className="field-error" role="alert">
                        {errors.name}
                      </span>
                    )}
                  </div>

                  <div className="form-row">
                    <label htmlFor="reg-email">
                      Email Address <span className="req-mark" aria-hidden="true">*</span>
                    </label>
                    <input
                      type="email"
                      id="reg-email"
                      name="email"
                      inputMode="email"
                      autoComplete="email"
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      enterKeyHint="next"
                      required
                      placeholder="ananya@college.edu"
                      aria-invalid={errors.email ? 'true' : undefined}
                      aria-describedby={errors.email ? 'reg-email-err' : undefined}
                      value={form.email}
                      onChange={updateField('email')}
                      onBlur={handleBlur('email')}
                    />
                    {errors.email && (
                      <span id="reg-email-err" className="field-error" role="alert">
                        {errors.email}
                      </span>
                    )}
                  </div>

                  <div className="form-row">
                    <label htmlFor="reg-phone">
                      WhatsApp Number <span className="req-mark" aria-hidden="true">*</span>
                    </label>
                    <input
                      type="tel"
                      id="reg-phone"
                      name="phone"
                      inputMode="tel"
                      autoComplete="tel"
                      enterKeyHint="next"
                      required
                      placeholder="+91 98765 43210"
                      aria-invalid={errors.phone ? 'true' : undefined}
                      aria-describedby={errors.phone ? 'reg-phone-err' : undefined}
                      value={form.phone}
                      onChange={updateField('phone')}
                      onBlur={handleBlur('phone')}
                    />
                    {errors.phone && (
                      <span id="reg-phone-err" className="field-error" role="alert">
                        {errors.phone}
                      </span>
                    )}
                  </div>

                  <div className="form-row">
                    <label htmlFor="reg-institution">
                      College / Organization <span className="req-mark" aria-hidden="true">*</span>
                    </label>
                    <input
                      type="text"
                      id="reg-institution"
                      name="institution"
                      autoComplete="organization"
                      enterKeyHint="next"
                      required
                      placeholder="RIT Kottayam"
                      aria-invalid={errors.institution ? 'true' : undefined}
                      aria-describedby={errors.institution ? 'reg-inst-err' : undefined}
                      value={form.institution}
                      onChange={updateField('institution')}
                      onBlur={handleBlur('institution')}
                    />
                    {errors.institution && (
                      <span id="reg-inst-err" className="field-error" role="alert">
                        {errors.institution}
                      </span>
                    )}
                  </div>

                  <div className="form-row">
                    <label htmlFor="reg-ieee">
                      IEEE Member ID <span className="optional">(Optional)</span>
                    </label>
                    <input
                      type="text"
                      id="reg-ieee"
                      name="ieeeId"
                      inputMode="numeric"
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      enterKeyHint="done"
                      placeholder="98765432"
                      aria-invalid={errors.ieeeId ? 'true' : undefined}
                      aria-describedby={errors.ieeeId ? 'reg-ieee-err' : undefined}
                      value={form.ieeeId}
                      onChange={updateField('ieeeId')}
                      onBlur={handleBlur('ieeeId')}
                    />
                    {errors.ieeeId && (
                      <span id="reg-ieee-err" className="field-error" role="alert">
                        {errors.ieeeId}
                      </span>
                    )}
                  </div>
                </div>
              ) : (
                <div key="step-2" className="reg-step-pane panel-enter">
                  <div className="form-row">
                    <span className="form-label-text" id="reg-mode-label">Participation</span>
                    <div className="mode-pill-group" role="radiogroup" aria-labelledby="reg-mode-label">
                      {MODE_OPTIONS.map((opt) => (
                        <label key={opt.value} className="mode-pill">
                          <input
                            type="radio"
                            name="mode"
                            value={opt.value}
                            checked={form.mode === opt.value}
                            onChange={updateField('mode')}
                          />
                          <span>{opt.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {form.mode === 'team' && (
                    <div className="form-row form-row--reveal">
                      <label htmlFor="reg-team-name">
                        Team Name <span className="req-mark" aria-hidden="true">*</span>
                      </label>
                      <input
                        type="text"
                        id="reg-team-name"
                        name="teamName"
                        enterKeyHint="done"
                        required
                        minLength={2}
                        placeholder="Fourier Queens"
                        aria-invalid={errors.teamName ? 'true' : undefined}
                        aria-describedby={errors.teamName ? 'reg-team-err' : undefined}
                        value={form.teamName}
                        onChange={updateField('teamName')}
                        onBlur={handleBlur('teamName')}
                      />
                      {errors.teamName && (
                        <span id="reg-team-err" className="field-error" role="alert">
                          {errors.teamName}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="form-row">
                    <span className="form-label-text" id="reg-track-label">Preferred Track</span>
                    <div className="track-list-group" role="radiogroup" aria-labelledby="reg-track-label">
                      {TRACK_OPTIONS.map((opt) => {
                        const isChecked = form.track === opt.value;
                        return (
                          <label key={opt.value} className={`track-option-row ${isChecked ? 'is-selected' : ''}`}>
                            <input
                              type="radio"
                              name="track"
                              value={opt.value}
                              checked={isChecked}
                              onChange={updateField('track')}
                            />
                            <span className="track-option-row__code">{opt.code}</span>
                            <span className="track-option-row__name">{opt.shortTitle}</span>
                            <span className="track-option-row__dot" aria-hidden="true"></span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <footer className="dialog-footer">
              {step === 1 ? (
                <button
                  type="button"
                  className="btn btn--pearl dialog-submit"
                  onClick={handleNextStep}
                >
                  <span>Continue to Buildathon</span>
                  <span className="btn__disc" aria-hidden="true">
                    <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
                      <path
                        d="M3.5 8H12.5M9 4.5L12.5 8L9 11.5"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </button>
              ) : (
                <div className="dialog-footer-pair">
                  <button
                    type="button"
                    className="btn btn--ghost-light dialog-back-btn"
                    onClick={() => setStep(1)}
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="btn btn--pearl dialog-submit"
                    disabled={isSubmitting}
                  >
                    <span>Confirm Registration</span>
                    <span className="btn__disc" aria-hidden="true">
                      <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
                        <path
                          d="M3.5 8H12.5M9 4.5L12.5 8L9 11.5"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                  </button>
                </div>
              )}
            </footer>
          </form>
        ) : (
          <div className="dialog-body register-confirmation panel-enter" role="status" aria-live="polite">
            <div className="pass-card">
              <div className="pass-card__head">
                <div>
                  <p className="eyebrow eyebrow--gold">PASS RESERVED</p>
                  <h3>Welcome to <CuriexLogo variant="inline" ariaLabel="CURIE X" /></h3>
                </div>
                <span className="pass-code-badge">{submittedData.passCode}</span>
              </div>

              <p className="pass-card__lead">
                Your provisional delegate pass is recorded for the <CuriexLogo variant="inline" ariaLabel="CURIE X" /> two-day program &amp; Buildathon.
              </p>

              <dl className="pass-meta-grid">
                <div>
                  <dt>Delegate</dt>
                  <dd>{submittedData.name}</dd>
                </div>
                <div>
                  <dt>Email</dt>
                  <dd>{submittedData.email}</dd>
                </div>
                <div>
                  <dt>Institution</dt>
                  <dd>{submittedData.institution}</dd>
                </div>
                <div>
                  <dt>Participation</dt>
                  <dd>
                    {submittedData.mode === 'team'
                      ? `Team: ${submittedData.teamName}`
                      : 'Individual'}
                  </dd>
                </div>
                <div>
                  <dt>Preferred Track</dt>
                  <dd>
                    Track {submittedData.trackObj.code} — {submittedData.trackObj.shortTitle}
                  </dd>
                </div>
                <div>
                  <dt>IEEE ID</dt>
                  <dd>{submittedData.ieeeId}</dd>
                </div>
              </dl>
            </div>

            <div className="dialog-actions">
              <button
                type="button"
                className="btn btn--pearl"
                onClick={() => closeTopLayer(dialogRef.current, 'confirm')}
              >
                <span>Done</span>
                <span className="btn__disc" aria-hidden="true">
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                    <path
                      d="M3.5 8.5L6.5 11.5L12.5 4.5"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}
