const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

/**
 * Capture image from video element
 */
export const captureImageFromVideo = (video) => {
  return new Promise((resolve, reject) => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      canvas.toBlob((blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Failed to capture image'));
        }
      }, 'image/jpeg', 0.95);
    } catch (error) {
      reject(error);
    }
  });
};

/**
 * Record attendance (Check In/Out)
 * If type is not provided, backend will auto-detect based on employee's current status
 */
export const recordAttendance = async (imageBlob, type) => {
  const formData = new FormData();
  formData.append('image', imageBlob, 'capture.jpg');
  if (type) {
    formData.append('type', type);
  }

  const response = await fetch(`${API_BASE_URL}/api/attendance/record`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error('Failed to record attendance');
  }

  return response.json();
};

/**
 * Get today's attendance
 */
export const getTodayAttendance = async () => {
  const response = await fetch(`${API_BASE_URL}/api/attendance/today`);

  if (!response.ok) {
    throw new Error('Failed to fetch today\'s attendance');
  }

  return response.json();
};

/**
 * Get attendance records
 */
export const getAttendanceRecords = async (params = {}) => {
  const queryString = new URLSearchParams(params).toString();
  const response = await fetch(`${API_BASE_URL}/api/attendance/records?${queryString}`);

  if (!response.ok) {
    throw new Error('Failed to fetch attendance records');
  }

  return response.json();
};

/**
 * Register new employee
 */
export const registerEmployee = async (employeeData, imageBlob) => {
  const formData = new FormData();
  formData.append('faceImage', imageBlob, 'face.jpg');
  formData.append('employeeId', employeeData.employeeId);
  formData.append('name', employeeData.name);
  if (employeeData.email) formData.append('email', employeeData.email);
  if (employeeData.department) formData.append('department', employeeData.department);
  if (employeeData.position) formData.append('position', employeeData.position);
  if (employeeData.phone) formData.append('phone', employeeData.phone);

  const response = await fetch(`${API_BASE_URL}/api/employees/register`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error('Failed to register employee');
  }

  return response.json();
};

/**
 * Get all employees
 */
export const getEmployees = async () => {
  const response = await fetch(`${API_BASE_URL}/api/employees`);

  if (!response.ok) {
    throw new Error('Failed to fetch employees');
  }

  return response.json();
};

/**
 * Get dashboard stats
 */
export const getDashboardStats = async () => {
  const response = await fetch(`${API_BASE_URL}/api/admin/dashboard`);

  if (!response.ok) {
    throw new Error('Failed to fetch dashboard stats');
  }

  return response.json();
};

/**
 * Export attendance as CSV
 */
export const exportAttendance = async (startDate, endDate) => {
  const params = new URLSearchParams();
  if (startDate) params.append('startDate', startDate);
  if (endDate) params.append('endDate', endDate);

  const response = await fetch(`${API_BASE_URL}/api/admin/attendance/export?${params}`);

  if (!response.ok) {
    throw new Error('Failed to export attendance');
  }

  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `attendance_${Date.now()}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
};
