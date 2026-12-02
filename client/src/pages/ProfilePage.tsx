import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { usersApi } from '@/api/users'
import { useMe } from '@/components/layout/AppLayout'
import { Button } from '@/components/ui/Button'
import { Field, Input } from '@/components/ui/Field'
import { errorMessage } from '@/lib/api'

const schema = z.object({
  fullName: z.string().trim().min(1, 'Enter your name').max(100, 'Use at most 100 characters')
})

type Values = z.infer<typeof schema>

export function ProfilePage() {
  const me = useMe()
  const queryClient = useQueryClient()

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty }
  } = useForm<Values>({
    resolver: zodResolver(schema),
    // `values` keeps the form in sync once the profile has loaded.
    values: { fullName: me.data?.full_name ?? '' }
  })

  const save = useMutation({
    mutationFn: (values: Values) => usersApi.updateMe({ full_name: values.fullName }),
    onSuccess: (profile) => {
      queryClient.setQueryData(['me'], profile)
      // The name appears in the people list and on every task row.
      queryClient.invalidateQueries({ queryKey: ['users'] })
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
      toast.success('Profile saved')
    },
    onError: (error) => toast.error(errorMessage(error))
  })

  return (
    <div className="max-w-lg space-y-6">
      <header>
        <h1 className="text-2xl font-semibold">Profile</h1>
        <p className="mt-1 text-sm text-zinc-500">Your name is shown to teammates on tasks.</p>
      </header>

      {me.isError ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {errorMessage(me.error)}
        </p>
      ) : (
        <form
          onSubmit={handleSubmit((values) => save.mutate(values))}
          noValidate
          className="space-y-5 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
        >
          <Field label="Email" hint="Your sign-in email cannot be changed here.">
            {(props) => <Input type="email" value={me.data?.email ?? ''} disabled readOnly {...props} />}
          </Field>
          <Field label="Full name" error={errors.fullName?.message}>
            {(props) => <Input autoComplete="name" disabled={me.isPending} {...props} {...register('fullName')} />}
          </Field>
          <Button type="submit" loading={save.isPending} disabled={!isDirty}>
            Save
          </Button>
        </form>
      )}
    </div>
  )
}
