import api from './axios'

export const getPhones = () =>
    api.get('/phone').then((res) =>
        Array.isArray(res.data)
            ? res.data.map((p) => ({
                ...p,
                isPrimary: Boolean(p.isPrimary ?? p.primary),
            }))
            : res.data
    )

export const sendOtp = (phoneNumber) =>
    api.post('/phone/send-otp', { phoneNumber })

export const verifyOtp = (phoneNumber, code) =>
    api.post('/phone/verify-otp', { phoneNumber, code })

export const deletePhone = (phoneNumber) =>
    api.delete('/phone/delete', { data: { phoneNumber } })

export const setPrimaryPhone = () =>
    api.post('/phone/set-primary')
