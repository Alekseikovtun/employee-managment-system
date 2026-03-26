// src/test/Login.test.jsx
//
// ─────────────────────────────────────────────────────────────────────────────
// HOW THIS FILE IS ORGANIZED
// ─────────────────────────────────────────────────────────────────────────────
// 1. Imports & Mocks         — set up dependencies and mock axios / react-router
// 2. Helper: renderLogin()   — DRY helper to render the component
// 3. Test Suite 1            — Rendering (form elements are present)
// 4. Test Suite 2            — Validation (required fields)
// 5. Test Suite 3            — Failed login (error message shown)
// 6. Test Suite 4            — Successful login (JWT stored, redirect fires)
// ─────────────────────────────────────────────────────────────────────────────
 
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest'
import axios from 'axios'
 
// ─── Component under test ───────────────────────────────────────────────────
import Login from '../pages/Login'
 
// ─────────────────────────────────────────────────────────────────────────────
// MOCK SETUP
// ─────────────────────────────────────────────────────────────────────────────
 
// WHY: We don't want tests to make real HTTP requests.
//      vi.mock replaces the entire 'axios' module with a fake version
//      where every export is a vi.fn() (a spy we can control).
vi.mock('axios')
 
// WHY: useNavigate() from react-router-dom triggers actual navigation.
//      We replace it with a spy so we can assert it was called with '/'.
const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  // Pull in the REAL module first (we still need MemoryRouter, etc.)
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    // Override only useNavigate
    useNavigate: () => mockNavigate,
  }
})
 
// ─────────────────────────────────────────────────────────────────────────────
// HELPER
// ─────────────────────────────────────────────────────────────────────────────
 
/**
 * renderLogin
 *
 * WHY: Login uses useNavigate which requires a Router context.
 *      MemoryRouter provides that context without a real browser URL.
 *      Wrapping here keeps every test DRY.
 */
function renderLogin() {
  return render(
    <MemoryRouter>
      <Login />
    </MemoryRouter>
  )
}
 
// ─────────────────────────────────────────────────────────────────────────────
// CLEANUP
// ─────────────────────────────────────────────────────────────────────────────
 
beforeEach(() => {
  // Clear localStorage before each test so stored tokens don't bleed between tests
  localStorage.clear()
  // Reset all mocks (call counts, return values) before each test
  vi.clearAllMocks()
})
 
afterEach(() => {
  // Restore any spied-on real implementations after each test
  vi.restoreAllMocks()
})
 
// ─────────────────────────────────────────────────────────────────────────────
// SUITE 1 — RENDERING
// ─────────────────────────────────────────────────────────────────────────────
 
describe('Login Page — Rendering', () => {
  /**
   * TEST: Email input is rendered
   *
   * WHY: The login form must have an email field so users can enter their
   *      credentials. We query by aria-label which also validates accessibility.
   */
  it('renders the email input field', () => {
    renderLogin()
    // getByLabelText looks for an <input> associated with a label/aria-label
    const emailInput = screen.getByLabelText(/email/i)
    expect(emailInput).toBeInTheDocument()
    expect(emailInput).toHaveAttribute('type', 'email')
  })
 
  /**
   * TEST: Password input is rendered
   *
   * WHY: Password field must exist and have type="password" so the
   *      browser masks the characters for security.
   */
  it('renders the password input field', () => {
    renderLogin()
    const passwordInput = screen.getByLabelText(/password/i)
    expect(passwordInput).toBeInTheDocument()
    expect(passwordInput).toHaveAttribute('type', 'password')
  })
 
  /**
   * TEST: Submit button is rendered
   *
   * WHY: The form is useless without a submit button. We also confirm it
   *      starts enabled (not disabled) so users can immediately interact.
   */
  it('renders the submit button', () => {
    renderLogin()
    const button = screen.getByRole('button', { name: /sign in/i })
    expect(button).toBeInTheDocument()
    expect(button).not.toBeDisabled()
  })
 
  /**
   * TEST: No error shown on initial render
   *
   * WHY: Error messages should only appear AFTER a failed attempt,
   *      not on the initial blank form.
   */
  it('does not display an error message on initial render', () => {
    renderLogin()
    // queryByRole returns null instead of throwing, safe for "should not exist" checks
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
 
// ─────────────────────────────────────────────────────────────────────────────
// SUITE 2 — VALIDATION (client-side, before any API call)
// ─────────────────────────────────────────────────────────────────────────────
 
describe('Login Page — Input Validation', () => {
  /**
   * TEST: Submitting empty form shows a validation error
   *
   * WHY: We must prevent empty submissions from reaching the API.
   *      Login.jsx checks for empty email/password and sets an error state.
   */
  it('shows an error when submitting with empty fields', async () => {
    renderLogin()
    // userEvent.setup() gives us a realistic event simulator (handles focus, blur, etc.)
    const user = userEvent.setup()
 
    await user.click(screen.getByRole('button', { name: /sign in/i }))
 
    // role="alert" is set on the error <p> in Login.jsx
    expect(await screen.findByRole('alert')).toHaveTextContent(
      /email and password are required/i
    )
  })
 
  /**
   * TEST: Submitting with only email shows a validation error
   *
   * WHY: Both fields are required. A partial submission should still be blocked.
   */
  it('shows an error when only email is provided', async () => {
    renderLogin()
    const user = userEvent.setup()
 
    await user.type(screen.getByLabelText(/email/i), 'john@company.com')
    await user.click(screen.getByRole('button', { name: /sign in/i }))
 
    expect(await screen.findByRole('alert')).toHaveTextContent(
      /email and password are required/i
    )
  })
 
  /**
   * TEST: Submitting with only password shows a validation error
   *
   * WHY: Same as above — both fields are mandatory.
   */
  it('shows an error when only password is provided', async () => {
    renderLogin()
    const user = userEvent.setup()
 
    await user.type(screen.getByLabelText(/password/i), 'secret123')
    await user.click(screen.getByRole('button', { name: /sign in/i }))
 
    expect(await screen.findByRole('alert')).toHaveTextContent(
      /email and password are required/i
    )
  })
 
  /**
   * TEST: Validation errors do NOT call the API
   *
   * WHY: Unnecessary API calls waste resources and add latency.
   *      The validation short-circuit must fire BEFORE axios.post is called.
   */
  it('does not call the API when validation fails', async () => {
    renderLogin()
    const user = userEvent.setup()
 
    await user.click(screen.getByRole('button', { name: /sign in/i }))
 
    // axios.post should have been called zero times
    expect(axios.post).not.toHaveBeenCalled()
  })
})
 
// ─────────────────────────────────────────────────────────────────────────────
// SUITE 3 — FAILED LOGIN (API returns an error)
// ─────────────────────────────────────────────────────────────────────────────
 
describe('Login Page — Failed Login', () => {
  /**
   * TEST: Server error message is displayed to the user
   *
   * WHY: When credentials are wrong the API returns 401 with a message.
   *      We must surface that message so the user knows what went wrong.
   *
   * HOW (mocking axios):
   *   axios.post.mockRejectedValueOnce(...) makes the next call to axios.post
   *   throw an error that looks like a real Axios error response.
   */
  it('displays the server error message on failed login', async () => {
    axios.post.mockRejectedValueOnce({
      response: { data: { message: 'Invalid credentials' } },
    })
 
    renderLogin()
    const user = userEvent.setup()
 
    await user.type(screen.getByLabelText(/email/i), 'wrong@company.com')
    await user.type(screen.getByLabelText(/password/i), 'wrongpassword')
    await user.click(screen.getByRole('button', { name: /sign in/i }))
 
    // findByRole waits for the element to appear (handles async state updates)
    expect(await screen.findByRole('alert')).toHaveTextContent(/invalid credentials/i)
  })
 
  /**
   * TEST: Generic fallback message when the error has no server body
   *
   * WHY: Network timeouts or 500 errors may not include a response body.
   *      We must show a safe fallback rather than crashing or showing nothing.
   */
  it('displays a fallback error message when server sends no message', async () => {
    // No .response property — simulates a network failure
    axios.post.mockRejectedValueOnce(new Error('Network Error'))
 
    renderLogin()
    const user = userEvent.setup()
 
    await user.type(screen.getByLabelText(/email/i), 'john@company.com')
    await user.type(screen.getByLabelText(/password/i), 'password123')
    await user.click(screen.getByRole('button', { name: /sign in/i }))
 
    expect(await screen.findByRole('alert')).toHaveTextContent(
      /login failed. please try again/i
    )
  })
 
  /**
   * TEST: JWT is NOT stored on a failed login
   *
   * WHY: Storing a token on failure would be a security bug — a user with
   *      wrong credentials must never gain an authenticated session.
   */
  it('does not store a token in localStorage on failed login', async () => {
    axios.post.mockRejectedValueOnce({
      response: { data: { message: 'Invalid credentials' } },
    })
 
    renderLogin()
    const user = userEvent.setup()
 
    await user.type(screen.getByLabelText(/email/i), 'wrong@company.com')
    await user.type(screen.getByLabelText(/password/i), 'wrongpassword')
    await user.click(screen.getByRole('button', { name: /sign in/i }))
 
    await screen.findByRole('alert') // wait for async to settle
    expect(localStorage.getItem('token')).toBeNull()
  })
 
  /**
   * TEST: Navigation does NOT fire on failed login
   *
   * WHY: The user must stay on the login page when credentials are wrong.
   */
  it('does not redirect on failed login', async () => {
    axios.post.mockRejectedValueOnce({
      response: { data: { message: 'Invalid credentials' } },
    })
 
    renderLogin()
    const user = userEvent.setup()
 
    await user.type(screen.getByLabelText(/email/i), 'wrong@company.com')
    await user.type(screen.getByLabelText(/password/i), 'wrongpassword')
    await user.click(screen.getByRole('button', { name: /sign in/i }))
 
    await screen.findByRole('alert') // wait for async to settle
    expect(mockNavigate).not.toHaveBeenCalled()
  })
})
 
// ─────────────────────────────────────────────────────────────────────────────
// SUITE 4 — SUCCESSFUL LOGIN
// ─────────────────────────────────────────────────────────────────────────────
 
describe('Login Page — Successful Login', () => {
  // Shared mock response that represents a real successful API response
  const MOCK_SUCCESS_RESPONSE = {
    data: {
      token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.mock',
      role: 'admin',
    },
  }
 
  /**
   * TEST: API is called with the correct credentials
   *
   * WHY: Verifies that what the user typed is what gets sent to the backend —
   *      catches typos in field names, payload structure, or the endpoint URL.
   */
  it('calls the login API with the correct email and password', async () => {
    axios.post.mockResolvedValueOnce(MOCK_SUCCESS_RESPONSE)
 
    renderLogin()
    const user = userEvent.setup()
 
    await user.type(screen.getByLabelText(/email/i), 'admin@company.com')
    await user.type(screen.getByLabelText(/password/i), 'securepassword')
    await user.click(screen.getByRole('button', { name: /sign in/i }))
 
    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledWith('/api/auth/login', {
        email: 'admin@company.com',
        password: 'securepassword',
      })
    })
  })
 
  /**
   * TEST: JWT token is stored in localStorage
   *
   * WHY: The rest of the app (Axios interceptors, protected routes) reads
   *      the token from localStorage. If it isn't stored correctly, every
   *      subsequent authenticated request will fail.
   */
  it('stores the JWT token in localStorage on success', async () => {
    axios.post.mockResolvedValueOnce(MOCK_SUCCESS_RESPONSE)
 
    renderLogin()
    const user = userEvent.setup()
 
    await user.type(screen.getByLabelText(/email/i), 'admin@company.com')
    await user.type(screen.getByLabelText(/password/i), 'securepassword')
    await user.click(screen.getByRole('button', { name: /sign in/i }))
 
    await waitFor(() => {
      expect(localStorage.getItem('token')).toBe(MOCK_SUCCESS_RESPONSE.data.token)
    })
  })
 
  /**
   * TEST: User role is stored in localStorage
   *
   * WHY: Role-based access control (RBAC) — the app uses the stored role to
   *      show/hide admin features. It must be persisted correctly after login.
   */
  it('stores the user role in localStorage on success', async () => {
    axios.post.mockResolvedValueOnce(MOCK_SUCCESS_RESPONSE)
 
    renderLogin()
    const user = userEvent.setup()
 
    await user.type(screen.getByLabelText(/email/i), 'admin@company.com')
    await user.type(screen.getByLabelText(/password/i), 'securepassword')
    await user.click(screen.getByRole('button', { name: /sign in/i }))
 
    await waitFor(() => {
      expect(localStorage.getItem('role')).toBe('admin')
    })
  })
 
  /**
   * TEST: User is redirected to the home page after login
   *
   * WHY: The whole point of a login page is to get you in.
   *      After storing credentials, navigate('/') must be called.
   */
  it('redirects to the home page on successful login', async () => {
    axios.post.mockResolvedValueOnce(MOCK_SUCCESS_RESPONSE)
 
    renderLogin()
    const user = userEvent.setup()
 
    await user.type(screen.getByLabelText(/email/i), 'admin@company.com')
    await user.type(screen.getByLabelText(/password/i), 'securepassword')
    await user.click(screen.getByRole('button', { name: /sign in/i }))
 
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/')
    })
  })
 
  /**
   * TEST: No error message is shown on successful login
   *
   * WHY: A clean success should never show an error alert. If the error state
   *      isn't properly cleared, stale errors from a previous attempt could
   *      flash on screen even during a successful login.
   */
  it('does not display an error message on successful login', async () => {
    axios.post.mockResolvedValueOnce(MOCK_SUCCESS_RESPONSE)
 
    renderLogin()
    const user = userEvent.setup()
 
    await user.type(screen.getByLabelText(/email/i), 'admin@company.com')
    await user.type(screen.getByLabelText(/password/i), 'securepassword')
    await user.click(screen.getByRole('button', { name: /sign in/i }))
 
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/')
    })
 
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})