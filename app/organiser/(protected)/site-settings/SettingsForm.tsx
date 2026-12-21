'use client'

import { useActionState } from 'react'
import type { FormState } from '@/lib/types'
import { updateSettingsAction } from '@/lib/settings-actions'
import FormField from '@/components/ui/FormField'
import SubmitButton from '@/components/ui/SubmitButton'
import FeedbackMessage from '@/components/ui/FeedbackMessage'

export default function SettingsForm({
  managerName,
  managerDesc,
}: {
  managerName: string
  managerDesc: string
}) {
  const [state, formAction] = useActionState(updateSettingsAction, {} as FormState)
  return (
    <section className="page-section">
      <form action={formAction}>
        <FormField
          label="Event Manager Name"
          id="managerName"
          name="managerName"
          type="text"
          defaultValue={state.values?.managerName ?? managerName}
          maxLength={120}
          required
        />
        <FormField
          label="Event Manager Description"
          id="managerDesc"
          name="managerDesc"
          multiline
          defaultValue={state.values?.managerDesc ?? managerDesc}
          maxLength={500}
          required
        />
        <div className="form-actions">
          <SubmitButton>Save Changes</SubmitButton>
        </div>
        <FeedbackMessage message={state.error} />
      </form>
    </section>
  )
}
