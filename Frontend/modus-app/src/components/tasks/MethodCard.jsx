import { Lightbulb } from 'lucide-react';
import Badge from '../ui/Badge';
import Card from '../ui/Card';
import { getSubjectType } from '../subjects/subjectTypes';
import { getMethodForSubject } from '../../utils/studyMethods';

export default function MethodCard({ subject }) {
  const type = getSubjectType(subject?.type);
  const method = getMethodForSubject(subject?.type);

  return (
    <Card className="overflow-hidden">
      <div
        className="p-5 text-white"
        style={{
          background: 'linear-gradient(135deg, #0B2C48 0%, #215185 60%, #4473B9 100%)',
        }}
      >
        <Badge tone="info">
          <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
          Recomendado para materias {type.label.toLowerCase()}s
        </Badge>
        <h2 className="mt-3 text-h2 text-white">{method.name}</h2>
        <p className="mt-1 text-sm text-white/85">{method.tagline}</p>
      </div>

      <div className="space-y-5 p-5">
        <p className="text-sm leading-6 text-modus-muted">{method.description}</p>

        <div>
          <h3 className="text-h3 text-modus-prusia">Cómo aplicarlo</h3>
          <ol className="mt-3 space-y-3">
            {method.steps.map((step, index) => (
              <li key={step} className="flex gap-3 text-sm text-modus-muted">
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
