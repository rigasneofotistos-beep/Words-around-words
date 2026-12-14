import type { ClaimKind } from '../../data/types';
import { useI18n } from '../../i18n/I18nProvider';

const CLS: Record<ClaimKind, string> = {
  observed: 'border-observed text-observed',
  inferred: 'border-inferred text-inferred',
  hypothesis: 'border-hypothesis text-hypothesis',
};

/** Small coloured tag: observed / inferred / hypothesis. Colour is never the only cue: the word is always shown. */
export function ClaimTag({ kind }: { kind: ClaimKind }) {
  const { t } = useI18n();
  return (
    <span className={`inline-block rounded border px-1.5 py-px align-middle text-[0.7rem] font-semibold uppercase tracking-wide ${CLS[kind]}`}>
      {t(`claims.${kind}`)}
    </span>
  );
}
