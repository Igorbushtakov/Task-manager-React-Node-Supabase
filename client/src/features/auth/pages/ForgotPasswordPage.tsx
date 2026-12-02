import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Field, Input } from '@/components/ui/Field'
import { supabase } from '@/lib/supabase'
import { AuthHeading, Notice, authLinkClass } from '../AuthLayout'
import { type ForgotPasswordValues, forgotPasswordSchema } from '../schemas'

export function ForgotPasswordPage() {
  const [formError, setFormError] = useState('')
  const [sentTo, setSentTo] = useState('')
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<ForgotPasswordValues>({ resolver: zodResolver(forgotPasswordSchema) })

  const onSubmit = handleSubmit(async ({ email }) => {
    setFormError('')
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`
    })
    if (error) setFormError(error.message)
    else setSentTo(email)
  })

  return (
    <>
      <AuthHeading title="Reset your password" subtitle="Enter your email and we will send you a reset link." />
      {formError && <Notice tone="error">{formError}</Notice>}
      {sentTo ? (
        <Notice tone="success">
          If an account exists for <strong>{sentTo}</strong>, a reset link is on its way.
        </Notice>
      ) : (
        <form onSubmit={onSubmit} noValidate className="mb-6 space-y-5">
          <Field label="Email" error={errors.email?.message}>
            {(props) => <Input type="email" autoComplete="email" {...props} {...register('email')} />}
          </Field>
          <Button type="submit" loading={isSubmitting} className="w-full">
            Send reset link
          </Button>
        </form>
      )}
      <Link to="/login" className={`text-sm ${authLinkClass}`}>
        Back to sign in
      </Link>
    </>
  )
}
