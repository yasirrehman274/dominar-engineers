"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { EyeIcon, EyeOffIcon, LockKeyholeIcon, MailIcon, ShieldCheckIcon } from "lucide-react"

import { InputField } from "@/components/shared/input-field"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { APP_BRAND, CURRENT_USER } from "@/lib/constants"

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [showPassword, setShowPassword] = React.useState(false)
  const [errors, setErrors] = React.useState<{ email?: string; password?: string }>({})
  const [error, setError] = React.useState<string | null>(null)
  const [submitting, setSubmitting] = React.useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors: typeof errors = {}
    if (!email.trim()) {
      nextErrors.email = "Email address is required."
    } else if (!EMAIL_PATTERN.test(email.trim())) {
      nextErrors.email = "Enter a valid email address."
    }
    if (!password) {
      nextErrors.password = "Password is required."
    }
    setErrors(nextErrors)
    setError(null)
    if (Object.keys(nextErrors).length > 0) {
      return
    }

    setSubmitting(true)
    try {
      // Session handling moves to the API layer later; this keeps the demo usable.
      await new Promise((resolve) => setTimeout(resolve, 400))
      router.push("/dashboard")
    } catch {
      setError("Sign in failed. Please try again.")
      setSubmitting(false)
    }
  }

  return (
    <main className="flex min-h-svh items-center justify-center bg-muted/40 p-4">
      <div className="flex w-full max-w-md flex-col gap-6">
        <Link href="/" className="flex items-center justify-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-xl bg-primary font-heading text-lg font-semibold text-primary-foreground">
            {APP_BRAND.shortName}
          </span>
          <span className="flex flex-col">
            <span className="font-heading text-lg font-semibold tracking-tight">
              {APP_BRAND.name}
            </span>
            <span className="text-xs text-muted-foreground">{APP_BRAND.subtitle}</span>
          </span>
        </Link>

        <Card>
          <CardHeader className="text-center">
            <CardTitle>Sign in to your account</CardTitle>
            <CardDescription>
              Use your administrator credentials to access the management system.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
              {error ? (
                <div
                  role="alert"
                  className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
                >
                  {error}
                </div>
              ) : null}

              <InputField
                id="login-email"
                label="Email"
                type="email"
                value={email}
                onValueChange={setEmail}
                placeholder="admin@dominarengineers.com"
                required
                autoComplete="username"
                error={errors.email}
              />

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="login-password" className="text-sm font-medium">
                    Password
                    <span className="text-destructive"> *</span>
                  </label>
                  <span className="text-xs text-muted-foreground">
                    Demo: any password
                  </span>
                </div>
                <div className="relative">
                  <LockKeyholeIcon
                    aria-hidden
                    className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
                  />
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value)
                      setErrors((current) => ({ ...current, password: "" }))
                    }}
                    required
                    autoComplete="current-password"
                    placeholder="••••••••"
                    aria-invalid={Boolean(errors.password)}
                    className="h-9 w-full rounded-md border border-input bg-background pr-9 pl-8 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute top-1/2 right-2 flex size-5 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    {showPassword ? (
                      <EyeOffIcon className="size-3.5" />
                    ) : (
                      <EyeIcon className="size-3.5" />
                    )}
                  </button>
                </div>
                {errors.password ? (
                  <p className="text-xs text-destructive">{errors.password}</p>
                ) : null}
              </div>

              <Button type="submit" className="w-full" disabled={submitting}>
                <MailIcon />
                {submitting ? "Signing in…" : "Sign in"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-3">
          <Separator />
          <div className="flex items-start gap-3 rounded-lg border bg-background p-4">
            <ShieldCheckIcon className="mt-0.5 size-4 shrink-0 text-success" />
            <div className="flex flex-col gap-1">
              <p className="text-sm font-medium">Demo account</p>
              <p className="text-xs text-muted-foreground">
                {CURRENT_USER.email} · {CURRENT_USER.role}. Any password signs you in —
                authentication is handled by the API layer in a later release.
              </p>
            </div>
          </div>
          <p className="text-center text-xs text-muted-foreground">
            {APP_BRAND.name} · Internal use only
          </p>
        </div>
      </div>
    </main>
  )
}