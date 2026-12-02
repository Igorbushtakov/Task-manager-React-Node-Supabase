import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Field, Input } from '@/components/ui/Field'
import { supabase } from '@/lib/supabase'
import { AuthHeading, Notice, authLinkClass } from '../AuthLayout'
import { type LoginValues, loginSchema } from '../schemas'

export function LoginPage() {
  const [formError, setFormError] = useState('')
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) })

  const onSubmit = handleSubmit(async (values) => {
    setFormError('')
    const { error } = await supabase.auth.signInWithPassword(values)
    // On success the auth listener updates the session and the guard redirects.
    if (error) {
      setFormError(
        error.code === 'email_not_confirmed'
          ? 'Confirm your email first: open the link we sent you.'
          : error.code === 'invalid_credentials'
            ? 'Wrong email or password.'
            : error.message
      )
    }
  })

  return (
    <>
      <AuthHeading
        title="Sign in"
        subtitle={
          <>
            New here?{' '}
            <Link to="/register" className={authLinkClass}>
              Create an account
            </Link>
          </>
        }
      />
      {formError && <Notice tone="error">{formError}</Notice>}
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <Field label="Email" error={errors.email?.message}>
          {(props) => <Input type="email" autoComplete="email" {...props} {...register('email')} />}
        </Field>
        <Field label="Password" error={errors.password?.message}>
          {(props) => <Input type="password" autoComplete="current-password" {...props} {...register('password')} />}
        </Field>
        <div className="text-right text-sm">
          <Link to="/forgot-password" className={authLinkClass}>
            Forgot password?
          </Link>
        </div>
        <Button type="submit" loading={isSubmitting} className="w-full">
          Sign in
        </Button>
      </form>
    </>
  )
}
