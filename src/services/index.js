import api from "../lib/api";

const data = (promise) => promise.then((res) => res.data);

// Cache keys for TanStack Query — invalidate by prefix, e.g. ["bookings"].
export const keys = {
  me: ["me"],
  packages: (params) => ["packages", params],
  package: (id) => ["packages", "detail", id],
  reviews: (id) => ["packages", "reviews", id],
  myBookings: ["bookings", "mine"],
  booking: (id) => ["bookings", "detail", id],
  adminBookings: (params) => ["bookings", "admin", params],
  wishlist: ["wishlist"],
  wishlistIds: ["wishlist", "ids"],
  notifications: ["notifications"],
  blogs: ["blogs"],
  guides: ["guides"],
  users: (params) => ["users", params],
  adminRequests: (params) => ["adminRequests", params],
  myAdminRequests: ["adminRequests", "mine"],
  stats: ["stats"],
};

export const authApi = {
  sync: (body) => data(api.post("/auth/sync", body)),
  me: () => data(api.get("/users/me")),
  updateMe: (body) => data(api.patch("/users/me", body)),
};

export const packagesApi = {
  list: (params) => data(api.get("/packages", { params })),
  get: (id) => data(api.get(`/packages/${id}`)),
  create: (body) => data(api.post("/packages", body)),
  update: (id, body) => data(api.patch(`/packages/${id}`, body)),
  setVisibility: (id, isActive) => data(api.patch(`/packages/${id}/visibility`, { isActive })),
  remove: (id) => data(api.delete(`/packages/${id}`)),
  reviews: (id) => data(api.get(`/packages/${id}/reviews`)),
  review: (id, body) => data(api.post(`/packages/${id}/reviews`, body)),
  deleteReview: (id, reviewId) => data(api.delete(`/packages/${id}/reviews/${reviewId}`)),
};

export const bookingsApi = {
  createPackage: (body) => data(api.post("/bookings", body)),
  createCustom: (body) => data(api.post("/bookings/custom", body)),
  mine: () => data(api.get("/bookings/mine")),
  get: (id) => data(api.get(`/bookings/${id}`)),
  acceptQuote: (id) => data(api.post(`/bookings/${id}/quote/accept`)),
  declineQuote: (id, reason) => data(api.post(`/bookings/${id}/quote/decline`, { reason })),
  cancel: (id, reason) => data(api.post(`/bookings/${id}/cancel`, { reason })),
};

export const paymentsApi = {
  createIntent: (bookingId) => data(api.post("/payments/create-intent", { bookingId })),
  confirm: (bookingId, paymentIntentId) =>
    data(api.post("/payments/confirm", { bookingId, paymentIntentId })),
};

export const wishlistApi = {
  list: () => data(api.get("/wishlist")),
  ids: () => data(api.get("/wishlist/ids")),
  add: (id) => data(api.put(`/wishlist/${id}`)),
  remove: (id) => data(api.delete(`/wishlist/${id}`)),
};

export const notificationsApi = {
  list: () => data(api.get("/notifications")),
  read: (id) => data(api.patch(`/notifications/${id}/read`)),
  readAll: () => data(api.post("/notifications/read-all")),
};

export const blogsApi = {
  list: () => data(api.get("/blogs")),
  create: (body) => data(api.post("/blogs", body)),
  update: (id, body) => data(api.patch(`/blogs/${id}`, body)),
  remove: (id) => data(api.delete(`/blogs/${id}`)),
};

export const adminRequestsApi = {
  create: (body) => data(api.post("/admin-requests", body)),
  mine: () => data(api.get("/admin-requests/mine")),
};

export const aiApi = {
  chat: (messages) => data(api.post("/ai/chat", { messages })),
};

export const adminApi = {
  stats: () => data(api.get("/admin/stats")),
  users: (params) => data(api.get("/admin/users", { params })),
  changeRole: (id, role) => data(api.patch(`/admin/users/${id}/role`, { role })),
  bookings: (params) => data(api.get("/admin/bookings", { params })),
  sendQuote: (id, body) => data(api.post(`/admin/bookings/${id}/quote`, body)),
  approve: (id, note) => data(api.post(`/admin/bookings/${id}/approve`, { note })),
  reject: (id, reason) => data(api.post(`/admin/bookings/${id}/reject`, { reason })),
  assignGuide: (id, guideId) => data(api.post(`/admin/bookings/${id}/assign-guide`, { guideId })),
  complete: (id, note) => data(api.post(`/admin/bookings/${id}/complete`, { note })),
  offlinePayment: (id, body) => data(api.post(`/admin/bookings/${id}/offline-payment`, body)),
  guides: () => data(api.get("/admin/guides")),
  createGuide: (body) => data(api.post("/admin/guides", body)),
  updateGuide: (id, body) => data(api.patch(`/admin/guides/${id}`, body)),
  deleteGuide: (id) => data(api.delete(`/admin/guides/${id}`)),
  adminRequests: (params) => data(api.get("/admin/admin-requests", { params })),
  approveAdminRequest: (id, note) => data(api.post(`/admin/admin-requests/${id}/approve`, { note })),
  rejectAdminRequest: (id, note) => data(api.post(`/admin/admin-requests/${id}/reject`, { note })),
};
