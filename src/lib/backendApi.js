import axios from "axios";
import { supabase } from "./supabase";

const baseURL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const client = axios.create({ baseURL });

async function request(method, url, data, config = {}) {
  const { data: sessionData } = await supabase.auth.getSession();
  const token = sessionData?.session?.access_token;

  return client.request({
    method,
    url,
    data,
    ...config,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(config.headers || {}),
    },
  }).then((response) => response.data);
}

export const getAdminProfile = () => request("get", "/admin/profile");

export const updateAdminProfile = (formData) => request("put", "/admin/profile", formData);

export const getAppointmentReports = () => request("get", "/admin/reports/appointments");

export const getDoctorReports = () => request("get", "/admin/reports/doctors");

export const getPatientReports = () => request("get", "/admin/reports/patients");

export const confirmOnlinePayment = (payload) =>
  request("post", "/payments/online/confirm", payload);

export const createAppointmentBooking = (payload) =>
  request("post", "/appointments", payload);

export const getMyAppointments = async (patientId) =>
  request("get", `/appointments/me?patientId=${encodeURIComponent(patientId)}`);

export const cancelAppointment = (id) =>
  request("put", `/appointments/${id}/cancel`);

export const rescheduleAppointment = (id, payload) =>
  request("put", `/appointments/${id}/reschedule`, payload);

