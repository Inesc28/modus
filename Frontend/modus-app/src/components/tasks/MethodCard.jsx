import { Lightbulb, Sparkles } from 'lucide-react';
import Badge from '../ui/Badge';
import Card from '../ui/Card';
import { getSubjectType } from '../subjects/subjectTypes';
import { getFallbackMethod } from '../../utils/studyMethods';

export default function MethodCard({ subject, method }) {
  const type = getSubjectType(subject?.type);
  const activeMethod = method ?? getFallbackMethod(subject?.type);

  return (
    <Card className="overflow-hidden">
      <div
        className="p-5 text-white"
        style={{
          background: 'linear-gradient(135deg, #0B2C48 0%, #215185 60%, #4473B9 100%)',
        }}
      >
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="info">
            <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
            {activeMethod.is_hybrid
              ? `Enfoque híbrido · ${subject?.name || type.label}`
              : `Recomendado para materias ${type.label.toLowerCase()}s`}
          </Badge>

          {activeMethod.is_hybrid && (
            <span className="inline-flex items-center gap-1 rounded-pill bg-modus-pervinca px-2.5 py-0.5 text-caption font-semibold text-modus-prusia">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Estrategia combinada
            </span>
          )}
        </div>

        <h2 className="mt-3 text-h2 text-white">{activeMethod.name}</h2>
        <p className="mt-1 text-sm text-white/85">{activeMethod.tagline}</p>
      </div>

      <div className="space-y-5 p-5">
        <p className="text-sm leading-6 text-modus-muted">{activeMethod.description}</p>

        <div>
          <h3 className="text-h3 text-modus-prusia">Cómo aplicarlo</h3>
          <ol className="mt-3 space-y-3">
            {activeMethod.steps.map((step, index) => (
              <li key={`${index}-${step.slice(0, 15)}`} className="flex gap-3 text-sm text-modus-muted">
                <span
                  aria-hidden="true"
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-pill bg-modus-pervinca text-caption font-bold text-modus-prusia"
                >
                  {index + 1}
                </span>
                <span className="pt-0.5">{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Card>
  );
}
