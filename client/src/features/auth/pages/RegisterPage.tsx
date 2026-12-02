import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Field, Input } from '@/components/ui/Field'
import { supabase } from '@/lib/supabase'
import { AuthHeading, Notice, authLinkClass } from '../AuthLayout'
import { type RegisterValues, registerSchema } from '../schemas'

export function RegisterPage() {
  const [formError, setFormError] = useState('')
  const [confirmationSentTo, setConfirmationSentTo] = useState('')
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<RegisterValues>({ resolver: zodResolver(registerSchema) })

  const onSubmit = handleSubmit(async ({ fullName, email, password }) => {
    setFormError('')
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      // full_name is copied into public.profiles by a database trigger.
      options: { data: { full_name: fullName }, emailRedirectTo: `${window.location.origin}/tasks` }
    })

    if (error) {
      setFormError(error.message)
      return
    }
    // With email confirmation on, there is no session until the link is opened.
    if (!data.session) setConfirmationSentTo(email)
  })

  if (confirmationSentTo) {
    return (
      <>
        <AuthHeading title="Check your email" subtitle="One more step to finish creating your account." />
        <Notice tone="success">
          We sent a confirmation link to <strong>{confirmationSentTo}</strong>. Open it to activate your account.
        </Notice>
        <Link to="/login" className={authLinkClass}>
          Back to sign in
        </Link>
      </>
    )
  }

  return (
    <>
      <AuthHeading
        title="Create an account"
        subtitle={
          <>
            Already registered?{' '}
            <Link to="/login" className={authLinkClass}>
              Sign in
            </Link>
          </>
        }
      />
      {formError && <Notice tone="error">{formError}</Notice>}
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <Field label="Full name" error={errors.fullName?.message}>
          {(props) => <Input autoComplete="name" {...props} {...register('fullName')} />}
        </Field>
        <Field label="Email" error={errors.email?.message}>
          {(props) => <Input type="email" autoComplete="email" {...props} {...register('email')} />}
        </Field>
        <Field label="Password" error={errors.password?.message} hint="At least 8 characters.">
          {(props) => <Input type="password" autoComplete="new-password" {...props} {...register('password')} />}
        </Field>
        <Field label="Repeat password" error={errors.confirmPassword?.message}>
          {(props) => <Input type="password" autoComplete="new-password" {...props} {...register('confirmPassword')} />}
        </Field>
        <Button type="submit" loading={isSubmitting} className="w-full">
          Create account
        </Button>
      </form>
    </>
  )
}
