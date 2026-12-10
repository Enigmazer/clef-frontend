import { useState, useEffect } from 'react'
import { Phone, Plus, Trash2, AlertTriangle } from 'lucide-react'
import ConfirmModal from '../../components/ConfirmModal'
import Modal from '../../components/Modal'
import { useAuth } from '../../context/AuthContext'
import { usePhonesQuery, useProfileMutations } from '../../hooks/useProfile'
import { Card, SectionTitle, StatusBanner } from './ProfileUI'
import { formatDate, getErrorMessage } from './helpers'

const COUNTRIES = [
  { code: 'US', dial: '+1', name: 'United States', flag: '🇺🇸' },
  { code: 'IN', dial: '+91', name: 'India', flag: '🇮🇳' },
  { code: 'GB', dial: '+44', name: 'United Kingdom', flag: '🇬🇧' },
  { code: 'CA', dial: '+1', name: 'Canada', flag: '🇨🇦' },
  { code: 'AU', dial: '+61', name: 'Australia', flag: '🇦🇺' },
  { code: 'DE', dial: '+49', name: 'Germany', flag: '🇩🇪' },
  { code: 'FR', dial: '+33', name: 'France', flag: '🇫🇷' },
  { code: 'IT', dial: '+39', name: 'Italy', flag: '🇮🇹' },
  { code: 'ES', dial: '+34', name: 'Spain', flag: '🇪🇸' },
  { code: 'BR', dial: '+55', name: 'Brazil', flag: '🇧🇷' },
  { code: 'MX', dial: '+52', name: 'Mexico', flag: '🇲🇽' },
  { code: 'JP', dial: '+81', name: 'Japan', flag: '🇯🇵' },
  { code: 'CN', dial: '+86', name: 'China', flag: '🇨🇳' },
  { code: 'ZA', dial: '+27', name: 'South Africa', flag: '🇿🇦' },
  { code: 'SG', dial: '+65', name: 'Singapore', flag: '🇸🇬' },
  { code: 'AE', dial: '+971', name: 'United Arab Emirates', flag: '🇦🇪' },
  { code: 'SA', dial: '+966', name: 'Saudi Arabia', flag: '🇸🇦' },
  { code: 'EG', dial: '+20', name: 'Egypt', flag: '🇪🇬' },
  { code: 'NG', dial: '+234', name: 'Nigeria', flag: '🇳🇬' },
  { code: 'KE', dial: '+254', name: 'Kenya', flag: '🇰🇪' },
  { code: 'RU', dial: '+7', name: 'Russia', flag: '🇷🇺' },
  { code: 'TR', dial: '+90', name: 'Turkey', flag: '🇹🇷' },
  { code: 'AR', dial: '+54', name: 'Argentina', flag: '🇦🇷' },
  { code: 'CO', dial: '+57', name: 'Colombia', flag: '🇨🇴' },
  { code: 'PK', dial: '+92', name: 'Pakistan', flag: '🇵🇰' },
  { code: 'BD', dial: '+880', name: 'Bangladesh', flag: '🇧🇩' },
  { code: 'ID', dial: '+62', name: 'Indonesia', flag: '🇮🇩' },
  { code: 'MY', dial: '+60', name: 'Malaysia', flag: '🇲🇾' },
  { code: 'PH', dial: '+63', name: 'Philippines', flag: '🇵🇭' },
  { code: 'VN', dial: '+84', name: 'Vietnam', flag: '🇻🇳' },
  { code: 'TH', dial: '+66', name: 'Thailand', flag: '🇹🇭' },
]

export default function PhoneSection({ onNavigateToSecurity }) {
  const { user } = useAuth()
  const { data: phonesData, isLoading: loading, isError, refetch } = usePhonesQuery()
  const phones = Array.isArray(phonesData) ? phonesData : []
  const mutations = useProfileMutations()

  const [modalOpen, setModalOpen] = useState(false)
  const [wizard, setWizard] = useState({
    step: 'enter_number', // 'enter_number' | 'enter_otp'
    countryCode: '+1',
    newPhone: '',
    sentPhone: '',
    otpCode: '',
    submitting: false,
    deleting: null,
    error: '',
    success: '',
    tfaGuardModal: false,
  })

  const setW = (patch) => setWizard(prev => ({ ...prev, ...patch }))
  const clearMessages = () => setW({ error: '', success: '' })

  const is2faEnabled = user?.twoFactorEnabled ?? false

  useEffect(() => {
    try {
      if (navigator.language) {
        const parts = navigator.language.split('-')
        const region = parts.length > 1 ? parts[1].toUpperCase() : navigator.language.toUpperCase()
        const found = COUNTRIES.find((c) => c.code === region)
        if (found) setW({ countryCode: found.dial })
      }
    } catch {
      // safely ignore if parsing fails
    }
  }, [])

  const handleSendOtp = async () => {
    if (!wizard.newPhone.trim()) { setW({ error: 'Enter a phone number.' }); return }
    const fullNumber = `${wizard.countryCode}${wizard.newPhone.trim().replace(/[\s-]/g, '')}`
    if (fullNumber.length > 20) { setW({ error: 'Phone number is too long.' }); return }

    clearMessages()
    setW({ submitting: true })
    try {
      await mutations.addPhoneOtp.mutateAsync(fullNumber)
      setW({ sentPhone: fullNumber, step: 'enter_otp' })
    } catch (err) {
      setW({ error: getErrorMessage(err, 'Failed to send OTP. Check the number and try again.') })
    } finally {
      setW({ submitting: false })
    }
  }

  const handleVerifyOtp = async () => {
    if (wizard.otpCode.length !== 6) { setW({ error: 'Enter the 6-digit code.' }); return }
    clearMessages()
    setW({ submitting: true })
    try {
      await mutations.verifyPhone.mutateAsync({ phone: wizard.sentPhone, code: wizard.otpCode.trim() })
      setW({ success: 'Phone number added successfully.', newPhone: '', sentPhone: '', otpCode: '' })
      closeModal()
    } catch (err) {
      setW({ error: getErrorMessage(err, 'Invalid or expired code. Try again.') })
    } finally {
      setW({ submitting: false })
    }
  }

  const handleDelete = async (phoneNumber) => {
    const phoneObj = phones.find(p => p.phoneNumber === phoneNumber)
    const isThisPrimary = Boolean(phoneObj?.isPrimary)
    if (is2faEnabled && isThisPrimary) {
      setW({ tfaGuardModal: true })
      return
    }

    clearMessages()
    setW({ deleting: phoneNumber })
    try {
      await mutations.deletePhone.mutateAsync(phoneNumber)
      setW({ success: 'Phone number removed.' })
    } catch (err) {
      setW({ error: getErrorMessage(err, 'Could not remove phone number.') })
    } finally {
      setW({ deleting: null })
    }
  }

  const handleSetPrimary = async () => {
    if (is2faEnabled) {
      setW({ tfaGuardModal: true })
      return
    }

    clearMessages()
    try {
      await mutations.setPrimaryPhone.mutateAsync()
      setW({ success: 'Primary phone updated.' })
    } catch (err) {
      setW({ error: getErrorMessage(err, 'Could not set primary phone.') })
    }
  }

  const openModal = () => {
    setW({ step: 'enter_number', error: '', newPhone: '', otpCode: '', sentPhone: '' })
    setModalOpen(true)
  }

  const closeModal = () => {
    setModalOpen(false)
  }

  const canAdd = phones.length < 2

  return (
    <Card>
      <SectionTitle sub={`Up to 2 numbers per account · ${phones.length}/2 added`}>
        <span className="flex items-center gap-2">
          <Phone size={15} className="text-green-500" />
          Phone numbers
        </span>
      </SectionTitle>

      <StatusBanner type="error" message={wizard.error && !modalOpen ? wizard.error : ''} onClose={() => setW({ error: '' })} />
      <StatusBanner type="success" message={wizard.success} onClose={() => setW({ success: '' })} />

      <div className="flex flex-col mb-4">
        {loading ? (
          <div className="h-10 flex items-center">
            <div className="w-4 h-4 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : isError ? (
          <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-xl p-4 flex flex-col items-center justify-center gap-3">
            <p className="text-sm text-red-700 dark:text-red-400">Failed to load phone numbers.</p>
            <button
              onClick={() => refetch()}
              className="text-xs font-medium px-4 py-2 bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-900/60 rounded-lg transition-colors"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {phones.length === 0 && (
              <p className="text-sm text-zinc-400 dark:text-zinc-500 py-2">No phone numbers added yet.</p>
            )}
            {phones.map((p) => {
              const isThisPrimary = Boolean(p.isPrimary)
              return (
                <div
                  key={p.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-3 gap-3"
                >
                  <div>
                    <span className="text-sm font-medium text-zinc-900 dark:text-white tracking-wide">{p.phoneNumber}</span>
                    {isThisPrimary && (
                      <span className="ml-2 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400 rounded-md">Primary</span>
                    )}
                    <span className="ml-3 text-xs text-zinc-400 dark:text-zinc-500">Added {formatDate(p.createdAt)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {!isThisPrimary && phones.length > 1 && (
                      <button
                        type="button"
                        onClick={handleSetPrimary}
                        disabled={mutations.setPrimaryPhone.isPending}
                        className="text-xs font-medium px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {mutations.setPrimaryPhone.isPending ? 'Updating…' : 'Make Primary'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDelete(p.phoneNumber)}
                      disabled={wizard.deleting === p.phoneNumber}
                      className="text-zinc-400 hover:text-red-500 dark:hover:text-red-400 transition-colors disabled:opacity-40 disabled:cursor-not-allowed p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 border border-transparent hover:border-red-100 dark:hover:border-red-900/50"
                      title="Remove"
                      aria-label={`Remove ${p.phoneNumber}`}
                    >
                      {wizard.deleting === p.phoneNumber
                        ? <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                        : <Trash2 size={14} />}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {canAdd && (
        <button
          onClick={openModal}
          className="text-sm font-medium px-4 py-2 border border-zinc-300 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-900 rounded-xl transition-colors flex items-center gap-2"
        >
          <Plus size={15} />
          Add a number
        </button>
      )}

      {/* ── Add Phone Modal ── */}
      <Modal isOpen={modalOpen} onClose={closeModal} title="Add Phone Number">
        <div className="pt-2">
          <StatusBanner type="error" message={wizard.error} onClose={() => setW({ error: '' })} />
          
          {wizard.step === 'enter_number' ? (
            <div className="space-y-4">
              <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed mb-4">
                Enter your phone number below. We will send you a 6-digit verification code to confirm ownership.
              </p>
              
              <div>
                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Phone Number</label>
                <div className="flex bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-green-500 focus-within:border-transparent transition-shadow">
                  <select
                    value={wizard.countryCode}
                    onChange={(e) => setW({ countryCode: e.target.value })}
                    className="bg-zinc-50 dark:bg-zinc-900 border-r border-zinc-300 dark:border-zinc-800 text-zinc-900 dark:text-white pl-3 pr-8 py-2.5 text-sm outline-none cursor-pointer"
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c.code} value={c.dial}>
                        {c.flag} {c.dial}
                      </option>
                    ))}
                  </select>
                  <input
                    type="tel"
                    placeholder="0000000000"
                    value={wizard.newPhone}
                    onChange={(e) => {
                      const val = e.target.value.replace(/[^\d\s-]/g, '')
                      const cleanLength = (wizard.countryCode + val.replace(/[\s-]/g, '')).length
                      if (cleanLength <= 20) setW({ newPhone: val })
                    }}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendOtp()}
                    className="flex-1 bg-transparent text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 px-3.5 py-2.5 text-sm outline-none w-full"
                    autoFocus
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button onClick={closeModal} className="flex-1 px-4 py-2.5 text-sm font-medium text-zinc-700 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-xl transition-colors">
                  Cancel
                </button>
                <button onClick={handleSendOtp} disabled={wizard.submitting} className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-green-500 hover:bg-green-600 rounded-xl transition-colors disabled:opacity-60 disabled:cursor-not-allowed">
                  {wizard.submitting ? 'Sending…' : 'Send OTP'}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                A 6-digit code was sent to <span className="font-medium text-zinc-700 dark:text-zinc-300">{wizard.sentPhone}</span>
              </p>
              
              <div className="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/40 rounded-xl flex items-start gap-2.5">
                <AlertTriangle size={15} className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <p className="text-xs text-amber-800 dark:text-amber-300">
                  SMS OTP is simulated due to Twilio limitations — enter the last 6 digits of your phone number to verify.
                </p>
              </div>

              <input
                type="text"
                inputMode="numeric"
                placeholder="Enter 6-digit code"
                maxLength={6}
                value={wizard.otpCode}
                onChange={(e) => setW({ otpCode: e.target.value.replace(/\D/g, '') })}
                onKeyDown={(e) => e.key === 'Enter' && handleVerifyOtp()}
                className="w-full border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 rounded-xl px-3.5 py-3 text-lg text-center tracking-[0.5em] font-mono outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-shadow"
                autoFocus
              />
              
              <div className="flex gap-3 mt-6">
                <button onClick={() => setW({ step: 'enter_number', otpCode: '' })} className="flex-1 px-4 py-2.5 text-sm font-medium text-zinc-700 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-xl transition-colors">
                  Back
                </button>
                <button onClick={handleVerifyOtp} disabled={wizard.submitting} className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-green-500 hover:bg-green-600 rounded-xl transition-colors disabled:opacity-60 disabled:cursor-not-allowed">
                  {wizard.submitting ? 'Verifying…' : 'Verify'}
                </button>
              </div>
              <div className="text-center mt-2">
                <button onClick={handleSendOtp} disabled={wizard.submitting} className="text-xs text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 transition-colors font-medium">
                  Resend code
                </button>
              </div>
            </div>
          )}
        </div>
      </Modal>

      {/* 2FA Guard Modal */}
      <ConfirmModal
        isOpen={wizard.tfaGuardModal}
        onClose={() => setW({ tfaGuardModal: false })}
        onConfirm={() => {
          setW({ tfaGuardModal: false })
          if (onNavigateToSecurity) onNavigateToSecurity()
        }}
        title="Two-Factor Authentication is Active"
        message="Your primary number is used for two-factor authentication. Disable 2FA first before making changes to your primary number."
        confirmText="Go to Security Settings"
        variant="amber"
      />
    </Card>
  )
}
