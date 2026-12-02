import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/Button'
import { Field, Input } from '@/components/ui/Field'
import { supabase } from '@/lib/supabase'
import { useAuth } from '../AuthProvider'
import { AuthHeading, Notice, authLinkClass } from '../AuthLayout'
import { type ResetPasswordValues, resetPasswordSchema } from '../schemas'

/**
 * Opened from the link in the reset email. supabase-js reads the token from
 * the URL and signs the user in, so by the time this renders there is a session.
 */
export function ResetPasswordPage() {
  const { session, loading } = useAuth()
  const navigate = useNavigate()
  const [formError, setFormError] = useState('')
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<ResetPasswordValues>({ resolver: zodResolver(resetPasswordSchema) })

  const onSubmit = handleSubmit(async ({ password }) => {
    setFormError('')
    const { error } = await supabase.auth.updateUser({ password })
    if (error) {
      setFormError(error.message)
      return
    }
    toast.success('Password updated')
    navigate('/tasks', { replace: true })
  })

  if (loading) {
    return <Loader2 className="size-6 animate-spin text-indigo-600" role="status" aria-label="Loading" />
  }

  if (!session) {
    return (
      <>
        <AuthHeading title="Link expired" subtitle="This reset link is invalid or has already been used." />
        <Link to="/forgot-password" className={authLinkClass}>
          Request a new link
        </Link>
      </>
    )
  }

  return (
    <>
      <AuthHeading title="Choose a new password" subtitle={`For ${session.user.email}`} />
      {formError && <Notice tone="error">{formError}</Notice>}
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <Field label="New password" error={errors.password?.message} hint="At least 8 characters.">
          {(props) => <Input type="password" autoComplete="new-password" {...props} {...register('password')} />}
        </Field>
        <Field label="Repeat password" error={errors.confirmPassword?.message}>
          {(props) => <Input type="password" autoComplete="new-password" {...props} {...register('confirmPassword')} />}
        </Field>
        <Button type="submit" loading={isSubmitting} className="w-full">
          Save password
        </Button>
      </form>
    </>
  )
}
