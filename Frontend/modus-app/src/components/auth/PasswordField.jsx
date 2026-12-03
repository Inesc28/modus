import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import Input from '../ui/Input';

export default function PasswordField({ id, name = 'password', label = 'Contraseña', ...props }) {
  const [visible, setVisible] = useState(false);
  const inputId = id ?? name;

  return (
    <div className="relative">
      <Input
        id={inputId}
        name={name}
        label={label}
        type={visible ? 'text' : 'password'}
        className="pr-12"
        {...props}
      />
      <button
        type="button"
        onClick={() => setVisible((current) => !current)}
        aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
        aria-pressed={visible}
        aria-controls={inputId}
        className="absolute right-1 top-[26px] inline-flex h-12 w-12 items-center justify-center rounded-lg text-modus-muted transition-colors hover:bg-modus-pervinca/60 hover:text-modus-prusia"
      >
        {visible ? (
          <EyeOff className="h-5 w-5" aria-hidden="true" />
        ) : (
          <Eye className="h-5 w-5" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
