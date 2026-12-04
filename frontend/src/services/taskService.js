

const BASE_URL = 'http://localhost:4000/api/tasks';


async function request(url, options = {}) {
  let response;

  try {
    response = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch (networkError) {
    throw new Error(
      'Cannot reach the server. Make sure the API is running on http://localhost:4000.'
    );
  }

  // 204 No Content (DELETE) has no body to parse.
  if (response.status === 204) return null;

  let payload = null;
  try {
    payload = await response.json();
  } catch (parseError) {
    payload = null;
  }

  if (!response.ok) {
    const message =
      (payload && payload.error) || `Request failed with status ${response.status}.`;
    const error = new Error(message);
    error.status = response.status;
    error.details = payload && payload.details;
    throw error;
  }

  return payload;
}

export function getTasks() {
  return request(BASE_URL);
}

export function createTask({ title, description, priority }) {
  return request(BASE_URL, {
    method: 'POST',
    body: JSON.stringify({ title, description, priority }),
  });
}

export function updateTask(id, { title, description, priority, completed }) {
  return request(`${BASE_URL}/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ title, description, priority, completed }),
  });
}

export function deleteTask(id) {
  return request(`${BASE_URL}/${id}`, { method: 'DELETE' });
}

export function toggleTask(id) {
  return request(`${BASE_URL}/${id}/toggle`, { method: 'PATCH' });
}
