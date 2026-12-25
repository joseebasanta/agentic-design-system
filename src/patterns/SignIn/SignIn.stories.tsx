import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, waitFor } from 'storybook/test'
import { SignInForm } from './SignInForm'

const meta = {
  title: 'Patterns/Sign in',
  component: SignInForm,
  parameters: {
    layout: 'centered',
    docs: { description: { component: 'A complete sign-in form made only of design-system components: TextInput, Checkbox, LinkButton, Button, Divider, ProviderAuthButton and Alert. The source is `src/patterns/SignIn/SignInForm.tsx`.' } },
  },
  tags: ['autodocs', 'pattern'],
  args: {
    signIn: fn(async (email: string, password: string) => email === 'sophia@acme.com' && password === 'correct horse'),
    startProvider: fn(),
  },
} satisfies Meta<typeof SignInForm>
export default meta
type Story = StoryObj<typeof meta>

/** Start here for a sign-in screen: every part comes from the package, with real validation. */
export const Default: Story = {}

/** Empty fields show an error when the form is sent, and focus moves to the first one. */
export const FieldErrors: Story = {
  name: 'Show field errors',
  tags: ['!autodocs'],
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Sign in' }))
    const email = canvas.getByRole('textbox', { name: /Email/ })
    await expect(email).toHaveAttribute('aria-invalid', 'true')
    await expect(email).toHaveFocus()
    await expect(args.signIn).not.toHaveBeenCalled()
  },
}

/** A wrong password shows one Alert above the form, not an error on each field. */
export const WrongPassword: Story = {
  name: 'Report a failed sign-in',
  tags: ['!autodocs'],
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('textbox', { name: /Email/ }), 'sophia@acme.com')
    await userEvent.type(canvas.getByLabelText(/Password/), 'wrong')
    await userEvent.click(canvas.getByRole('button', { name: 'Sign in' }))
    await expect(args.signIn).toHaveBeenCalledWith('sophia@acme.com', 'wrong', true)
    await waitFor(() => expect(canvas.getByText(/Incorrect email or password/)).toBeVisible())
    await expect(canvas.getByRole('img', { name: 'Error' })).toBeVisible()
  },
}

export const Providers: Story = {
  name: 'Continue with a provider',
  // Looks the same as Default after it runs. It only tests the provider and the link.
  tags: ['test-only', '!manifest'],
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Continue with Google' }))
    await expect(args.startProvider).toHaveBeenCalledWith('google')
    await expect(canvas.getByRole('link', { name: 'Forgot password?' })).toHaveAttribute('href', '#forgot-password')
  },
}
