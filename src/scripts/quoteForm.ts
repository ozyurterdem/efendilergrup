/**
 * Teklif formu istemcisi: alanları forms-relay sözleşmesine çevirir, gönderir
 * ve sonucu formun durum satırına yazar.
 *
 * Relay sözleşmesi (forms-relay `FormRequest`): `name` en az 2, `message` en az
 * 10 karakter ister; `extra` düz metin sözlüğüdür ve e-postada "Ek bilgi"
 * başlığı altında basılır.
 */

const MIN_MESSAGE_LENGTH = 10;
const RATE_LIMITED = 429;

export interface QuoteFields {
  company: string;
  email: string;
  country: string;
  categoryLabel: string;
  notes: string;
  locale: string;
  honeypot: string;
}

export interface RelayPayload {
  site: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  honeypot: string;
  extra: Record<string, string>;
}

type StatusKind = 'info' | 'success' | 'error';

/** Not kısa ya da boşsa relay'in asgari mesaj uzunluğunu talep özetiyle tamamlar. */
const composeMessage = (fields: QuoteFields): string => {
  const notes = fields.notes.trim();
  if (notes.length >= MIN_MESSAGE_LENGTH) return notes;

  const summary = `Teklif talebi / Quote request: ${fields.categoryLabel}, ${fields.country}`;
  return notes ? `${notes}\n\n${summary}` : summary;
};

export const buildRelayPayload = (fields: QuoteFields, siteKey: string): RelayPayload => ({
  site: siteKey,
  name: fields.company.trim(),
  email: fields.email.trim(),
  subject: `Teklif talebi: ${fields.categoryLabel}`,
  message: composeMessage(fields),
  honeypot: fields.honeypot,
  extra: {
    Firma: fields.company.trim(),
    Ulke: fields.country.trim(),
    Kategori: fields.categoryLabel,
    Dil: fields.locale,
  },
});

const readFields = (form: HTMLFormElement): QuoteFields => {
  const data = new FormData(form);
  const text = (name: string): string => String(data.get(name) ?? '');
  const category = form.elements.namedItem('category') as HTMLSelectElement;

  return {
    company: text('company'),
    email: text('email'),
    country: text('country'),
    categoryLabel: category.selectedOptions[0]?.text ?? text('category'),
    notes: text('notes'),
    locale: text('locale'),
    honeypot: text('website'),
  };
};

const showStatus = (form: HTMLFormElement, kind: StatusKind, text: string): void => {
  const status = form.querySelector<HTMLElement>('[data-quote-status]');
  if (!status) return;
  status.textContent = text;
  status.dataset.kind = kind;
};

const sendQuote = async (form: HTMLFormElement): Promise<void> => {
  const { endpoint = '', siteKey = '', msgSending, msgSuccess, msgError, msgRateLimited } = form.dataset;
  const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]');

  showStatus(form, 'info', msgSending ?? '');
  if (submit) submit.disabled = true;

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(buildRelayPayload(readFields(form), siteKey)),
    });

    if (response.ok) {
      form.reset();
      showStatus(form, 'success', msgSuccess ?? '');
      return;
    }
    const failure = response.status === RATE_LIMITED ? msgRateLimited : msgError;
    showStatus(form, 'error', failure ?? '');
  } catch {
    // Ağ hatası: kullanıcı yeniden deneyebilsin diye form içeriği korunur.
    showStatus(form, 'error', msgError ?? '');
  } finally {
    if (submit) submit.disabled = false;
  }
};

export const initQuoteForm = (form: HTMLFormElement): void => {
  form.addEventListener('submit', (event) => {
    event.preventDefault();

    if (!form.checkValidity()) {
      showStatus(form, 'error', form.dataset.msgInvalid ?? '');
      form.reportValidity();
      return;
    }
    void sendQuote(form);
  });
};
