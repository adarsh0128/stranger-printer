const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

function buildUrl(path) {
  return `${API_BASE_URL}${path}`;
}

async function parseJsonResponse(response) {
  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const message =
      payload?.error?.message ||
      payload?.message ||
      `Request failed with status ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    error.code = payload?.error?.code || 'API_ERROR';
    throw error;
  }

  return payload;
}

/**
 * Requests one random pending picture from the backend queue.
 */
export async function fetchNextRandomImage(signal) {
  const response = await fetch(buildUrl('/api/images/next'), {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal,
  });
  return parseJsonResponse(response);
}

/**
 * Fetches live platform statistics (uploaded, delivered, exchanged, pending).
 */
export async function fetchExchangeStats(signal) {
  const response = await fetch(buildUrl('/api/stats'), {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal,
  });
  return parseJsonResponse(response);
}

/**
 * Uploads an image file with real progress tracking via XMLHttpRequest.
 * @param {File} file
 * @param {(percent: number) => void} onProgress
 */
export function uploadPicture(file, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const formData = new FormData();
    formData.append('image', file);

    xhr.open('POST', buildUrl('/api/images/upload'));
    xhr.setRequestHeader('Accept', 'application/json');

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && typeof onProgress === 'function') {
        const percent = Math.round((event.loaded / event.total) * 100);
        onProgress(percent);
      }
    };

    xhr.onload = () => {
      let payload = null;
      try {
        payload = JSON.parse(xhr.responseText);
      } catch {
        payload = null;
      }

      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(payload);
      } else {
        const message =
          payload?.error?.message ||
          payload?.message ||
          `Upload failed with status ${xhr.status}`;
        const err = new Error(message);
        err.status = xhr.status;
        err.code = payload?.error?.code || 'UPLOAD_FAILED';
        reject(err);
      }
    };

    xhr.onerror = () => {
      reject(new Error('Network error while uploading your picture. Please check your connection.'));
    };

    xhr.send(formData);
  });
}

/**
 * Reports an inappropriate received image using its public receiptCode.
 */
export async function reportDeliveredImage(receiptCode, reason = 'inappropriate') {
  const response = await fetch(buildUrl('/api/images/report'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ receiptCode, reason }),
  });
  return parseJsonResponse(response);
}
