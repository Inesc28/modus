const METHODS = {
  theoretical: {
    is_hybrid: false,
    name: 'Active Recall',
    tagline: 'Recuperación activa',
    description:
      'Cierra los apuntes y explica de memoria lo que acabas de estudiar. Recuperar la información refuerza la retención mucho más que releerla.',
    steps: [
      'Lee una sección corta del material y ciérrala.',
      'Escribe o di en voz alta todo lo que recuerdes, sin mirar.',
      'Compara con los apuntes y marca solo lo que falló.',
      'Repite la recuperación al día siguiente y a la semana.',
    ],
  },
  practical: {
    is_hybrid: false,
    name: 'Pomodoro',
    tagline: 'Bloques de trabajo con pausas',
    description:
      'Alterna 25 minutos de práctica enfocada con 5 de descanso. Funciona bien para avanzar en entregas y ejercicios sin perder el ritmo.',
    steps: [
      'Elige una sola tarea práctica y define el resultado del bloque.',
      'Trabaja 25 minutos sin interrupciones.',
      'Descansa 5 minutos y registra el avance.',
      'Cada cuatro bloques, toma una pausa larga de 15 a 30 minutos.',
    ],
  },
  numerical: {
    is_hybrid: false,
    name: 'Síntesis Feynman',
    tagline: 'Explica el problema en voz alta',
    description:
      'Explica el concepto o el ejercicio como si se lo enseñaras a alguien que no sabe nada. Así detectas exactamente dónde está el hueco en tu comprensión.',
    steps: [
      'Escribe el concepto o problema en una hoja en blanco.',
      'Explícalo con tus palabras, sin tecnicismos.',
      'Identifica dónde te trabas y vuelve al material.',
      'Simplifica la explicación y resuélvelo con un ejemplo nuevo.',
    ],
  },
};

export function getMethodForSubject(type) {
  return METHODS[type] ?? METHODS.theoretical;
}

export const getFallbackMethod = getMethodForSubject;