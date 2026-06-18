import { useState } from 'react'
import { Shield, AlertCircle, Eye, EyeOff, CheckCircle2, Lock } from 'lucide-react'
import Modal from '../../components/Modal'
import { usePhonesQuery, useProfileMutations } from '../../hooks/useProfile'
import { Card, SectionTitle, StatusBanner } from './ProfileUI'
import { getErrorMessage } from './helpers'
import SettingRow from '../subject/SettingRow'

export default function SecuritySection({ user }) {
  const mutations = useProfileMutations()
  const { data: phonesData } = usePhonesQuery()
  const phones = Array.isArray(phonesData) ? phonesData : []
  const hasPrimary = phones.some(p => p.isPrimary === true || p.primary === true) || phones.length > 0
  const hasPassword = user?.hasPassword ?? false
  const is2faEnabled = user?.twoFactorEnabled ?? false

  // Main UI Notifications
  const [success, setSuccess] = useState('')

  // Password Modal State
  const [pwModalOpen, setPwModalOpen] = useState(false)
  const [setPwValue, setSetPwValue] = useState('')
  const [setPwConfirm, setSetPwConfirm] = useState('')
  const [currentPwValue, setCurrentPwValue] = useState('')
  const [newPwValue, setNewPwValue] = useState('')
  const [newPwConfirm, setNewPwConfirm] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [pwLoading, setPwLoading] = useState(false)
  const [pwError, setPwError] = useState('')

  const closePwModal = () => {
    setPwModalOpen(false)
    setPwError('')
    setSetPwValue(''); setSetPwConfirm('')
    setCurrentPwValue(''); setNewPwValue(''); setNewPwConfirm('')
    setShowPw(false)
  }

  const handleSetPasswordSubmit = async () => {
    if (setPwValue !== setPwConfirm) { setPwError('Passwords do not match.'); return }
    if (setPwValue.length < 8 || setPwValue.length > 64) { setPwError('Password must be between 8 and 64 characters.'); return }
    setPwError('')
    setPwLoading(true)
    try {
      await mutations.setPassword.mutateAsync({ password: setPwValue })
      setSuccess('Password set successfully. You can now sign in with email.')
      closePwModal()
    } catch (err) {
      setPwError(getErrorMessage(err, 'Failed to set password. Please try again.'))
    } finally {
      setPwLoading(false)
    }
  }

  const handleUpdatePasswordSubmit = async () => {
    if (!currentPwValue) { setPwError('Current password is required.'); return }
    if (newPwValue !== newPwConfirm) { setPwError('New passwords do not match.'); return }
    if (newPwValue.length < 8 || newPwValue.length > 64) { setPwError('New password must be between 8 and 64 characters.'); return }
    setPwError('')
    setPwLoading(true)
    try {
      await mutations.updatePassword.mutateAsync({ currentPassword: currentPwValue, newPassword: newPwValue })
      setSuccess('Password updated successfully.')
      closePwModal()
    } catch (err) {
      setPwError(getErrorMessage(err, 'Failed to update password. Please check your current password and try again.'))
    } finally {
      setPwLoading(false)
    }
  }

  // 2FA State
  const [tfaModalState, setTfaModalState] = useState({ isOpen: false, type: 'enable', step: 'confirm' })
  const [tfaCode, setTfaCode] = useState('')
  const [tfaSubmitting, setTfaSubmitting] = useState(false)
  const [tfaError, setTfaError] = useState('')

  const openTfaModal = (type) => {
    setTfaModalState({ isOpen: true, type, step: 'confirm' })
    setTfaError(''); setTfaCode('')
  }

  const closeTfaModal = () => {
    setTfaModalState(prev => ({ ...prev, isOpen: false }))
    setTfaCode('')
  }

  const handleTfaInit = async () => {
    setTfaError(''); setTfaSubmitting(true)
    try {
      await mutations.send2faOtp.mutateAsync()
      setTfaModalState(prev => ({ ...prev, step: 'otp' }))
    } catch (err) {
      setTfaError(getErrorMessage(err, 'Failed to send OTP.'))
    } finally {
      setTfaSubmitting(false)
    }
  }

  const handleTfaConfirm = async () => {
    if (tfaCode.length !== 6) { setTfaError('Enter the 6-digit code.'); return }
    setTfaError(''); setTfaSubmitting(true)
    try {
      if (tfaModalState.type === 'enable') {
        await mutations.enable2fa.mutateAsync({ otpCode: tfaCode })
        setSuccess('Two-factor authentication enabled successfully.')
      } else {
        await mutations.disable2fa.mutateAsync({ otpCode: tfaCode })
        setSuccess('Two-factor authentication disabled.')
      }
      closeTfaModal()
    } catch (err) {
      setTfaError(getErrorMessage(err, 'Invalid or expired code.'))
    } finally {
      setTfaSubmitting(false)
    }
  }

  return (
    <Card id="security-section">
      <SectionTitle sub="Manage your password and authentication settings">
        <span className="flex items-center gap-2">
          <Shield size={15} className="text-green-500" />
          Security
        </span>
      </SectionTitle>

      <StatusBanner type="success" message={success} onClose={() => setSuccess('')} />

      <div className="flex flex-col">
        {/* Password Row */}
        <SettingRow
          title="Email Password"
          description={
            hasPassword 
              ? "You have a password set for email sign in." 
              : "You currently sign in via Google or GitHub. Set a password to enable email sign in."
          }
          action={
            <button
              onClick={() => setPwModalOpen(true)}
              className="text-sm font-medium px-4 py-2 bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-xl transition-colors"
            >
              {hasPassword ? 'Update password' : 'Set password'}
            </button>
          }
        />

        {/* 2FA Row */}
        <SettingRow
          title="Two-Factor Authentication"
          description={
            <>
              Add an extra layer of security to your account. Receive an OTP on your phone when signing in.
              {!hasPrimary && !is2faEnabled && (
                <span className="block text-xs text-amber-600 dark:text-amber-500 mt-1">
                  Add a phone number to enable 2FA.
                </span>
              )}
            </>
          }
          action={
            <div className="flex items-center gap-3">
              {is2faEnabled && (
                <span className="hidden sm:flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400">
                  <CheckCircle2 size={13} />
                  Enabled
                </span>
              )}
              <button
                onClick={() => openTfaModal(is2faEnabled ? 'disable' : 'enable')}
                disabled={!is2faEnabled && !hasPrimary}
                className={`text-sm font-medium px-4 py-2 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                  is2faEnabled 
                    ? 'text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20' 
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white hover:bg-zinc-200 dark:hover:bg-zinc-700'
                }`}
              >
                {is2faEnabled ? 'Disable' : 'Enable 2FA'}
              </button>
            </div>
          }
        />
      </div>

      {/* ── Password Modal ── */}
      <Modal isOpen={pwModalOpen} onClose={closePwModal} title={hasPassword ? 'Update Password' : 'Set Password'}>
        <div className="pt-2 space-y-4">
          <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed mb-4">
            {hasPassword 
              ? "Update your password below. Make sure to use a strong, unique password." 
              : "Create a password to sign in with your email address instead of just Google or GitHub."}
          </p>

          <StatusBanner type="error" message={pwError} onClose={() => setPwError('')} />

          {!hasPassword ? (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">New Password</label>
                <div className="relative">
                  <input
                    type={showPw ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={setPwValue}
                    onChange={(e) => setSetPwValue(e.target.value)}
                    className="w-full border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white rounded-xl px-3.5 py-2.5 pr-10 text-sm outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-shadow"
                  />
                  <button type="button" onClick={() => setShowPw(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300">
                    {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Confirm Password</label>
                <input
                  type={showPw ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={setPwConfirm}
                  onChange={(e) => setSetPwConfirm(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSetPasswordSubmit()}
                  className="w-full border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-shadow"
                />
              </div>
              
              <div className="flex gap-3 mt-6">
                <button onClick={closePwModal} className="flex-1 px-4 py-2.5 text-sm font-medium text-zinc-700 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-xl transition-colors">
                  Cancel
                </button>
                <button onClick={handleSetPasswordSubmit} disabled={pwLoading || !setPwValue || !setPwConfirm} className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-green-500 hover:bg-green-600 rounded-xl transition-colors disabled:opacity-60 disabled:cursor-not-allowed">
                  {pwLoading ? 'Saving…' : 'Save Password'}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Current Password</label>
                <div className="relative">
                  <input
                    type={showPw ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={currentPwValue}
                    onChange={(e) => setCurrentPwValue(e.target.value)}
                    className="w-full border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white rounded-xl px-3.5 py-2.5 pr-10 text-sm outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-shadow"
                  />
                  <button type="button" onClick={() => setShowPw(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300">
                    {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">New Password</label>
                <input
                  type={showPw ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={newPwValue}
                  onChange={(e) => setNewPwValue(e.target.value)}
                  className="w-full border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-shadow"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Confirm New Password</label>
                <input
                  type={showPw ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={newPwConfirm}
                  onChange={(e) => setNewPwConfirm(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleUpdatePasswordSubmit()}
                  className="w-full border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-shadow"
                />
              </div>
              
              <div className="flex gap-3 mt-6">
                <button onClick={closePwModal} className="flex-1 px-4 py-2.5 text-sm font-medium text-zinc-700 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-xl transition-colors">
                  Cancel
                </button>
                <button onClick={handleUpdatePasswordSubmit} disabled={pwLoading || !currentPwValue || !newPwValue || !newPwConfirm} className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-green-500 hover:bg-green-600 rounded-xl transition-colors disabled:opacity-60 disabled:cursor-not-allowed">
                  {pwLoading ? 'Updating…' : 'Update Password'}
                </button>
              </div>
            </div>
          )}
        </div>
      </Modal>

      {/* ── 2FA Flow Modal ── */}
      <Modal
        isOpen={tfaModalState.isOpen}
        onClose={closeTfaModal}
        title={tfaModalState.type === 'enable' ? 'Enable Two-Factor Authentication' : 'Disable Two-Factor Authentication'}
      >
        {tfaModalState.step === 'confirm' ? (
          <div className="space-y-4 pt-1">
            <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
              {tfaModalState.type === 'enable'
                ? "To enable two-factor authentication, we need to verify your primary phone number. We will send a 6-digit OTP to your primary number to confirm your identity."
                : "To disable two-factor authentication, we will send a 6-digit OTP to your primary phone number to confirm your identity."}
            </p>
            <StatusBanner type="error" message={tfaError} onClose={() => setTfaError('')} />
            <div className="flex gap-3 mt-6">
              <button
                onClick={closeTfaModal}
                className="flex-1 px-4 py-2.5 text-sm text-zinc-700 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-xl transition-colors font-medium border border-zinc-200 dark:border-[#333]"
              >
                Cancel
              </button>
              <button
                onClick={handleTfaInit}
                disabled={tfaSubmitting}
                className={`flex-1 px-4 py-2.5 text-sm text-white font-medium rounded-xl transition-colors ${tfaModalState.type === 'enable' ? 'bg-green-500 hover:bg-green-600' : 'bg-red-500 hover:bg-red-600'
                  } disabled:opacity-60 disabled:cursor-not-allowed`}
              >
                {tfaSubmitting ? 'Sending…' : 'Send OTP'}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 pt-1">
            <p className="text-sm text-zinc-600 dark:text-zinc-300">
              Enter the 6-digit OTP sent to your primary phone number to continue.
            </p>
            <input
              type="text"
              inputMode="numeric"
              placeholder="000000"
              maxLength={6}
              value={tfaCode}
              onChange={(e) => setTfaCode(e.target.value.replace(/\D/g, ''))}
              onKeyDown={(e) => e.key === 'Enter' && handleTfaConfirm()}
              className="w-full border border-zinc-300 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 rounded-xl px-3.5 py-3 text-lg text-center tracking-[0.5em] font-mono outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-shadow font-medium"
              autoFocus
            />
            <StatusBanner type="error" message={tfaError} onClose={() => setTfaError('')} />

            <div className="flex gap-3 mt-6">
              <button
                onClick={closeTfaModal}
                className="flex-1 px-4 py-2.5 text-sm text-zinc-700 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-xl transition-colors font-medium border border-zinc-200 dark:border-[#333]"
              >
                Cancel
              </button>
              <button
                onClick={handleTfaConfirm}
                disabled={tfaSubmitting || tfaCode.length !== 6}
                className={`flex-1 px-4 py-2.5 text-sm text-white font-medium rounded-xl transition-colors ${tfaModalState.type === 'enable' ? 'bg-green-500 hover:bg-green-600' : 'bg-red-500 hover:bg-red-600'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {tfaSubmitting ? 'Verifying…' : 'Verify'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </Card>
  )
}
