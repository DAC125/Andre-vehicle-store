'use client';

import { startTransition, useActionState } from 'react';
import type { FormEvent } from 'react';
import type { FormState } from '@/lib/types';

// Envía un formulario a una Server Action SIN vaciarlo: React 19 borra los campos después
// de cada <form action>, y si hay un error no queremos que se pierda lo que se escribió
export function useFormAction(action: (prev: FormState, formData: FormData) => Promise<FormState>) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(action, undefined);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => formAction(data));
  };

  return { state, pending, onSubmit };
}
