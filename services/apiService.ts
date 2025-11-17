import { MockData, UserWithRole, ResourceKey, Proposal, RDO, Order, Invoice } from '../types';

// This file now acts as a true API client. In a real application, 
// these functions make network requests to a backend server.

// Helper for API calls
async function apiFetch(url: string, options: RequestInit = {}) {
  const defaultOptions: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
    },
    ...options,
  };

  try {
    const response = await fetch(url, defaultOptions);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: 'An unknown error occurred, and the response was not valid JSON.' }));
      throw new Error(errorData.message || `API request failed with status ${response.status}`);
    }

    // Handle responses with no content (e.g., HTTP 204 from DELETE)
    if (response.status === 204) {
      return null;
    }
    
    return response.json();
  } catch (error) {
    console.error(`API Fetch Error: ${error instanceof Error ? error.message : String(error)}`, { url, options });
    throw error;
  }
}

export const loginUser = (email: string, password: string): Promise<UserWithRole> => {
  // FIX: Cast the result of apiFetch to the expected Promise<UserWithRole> type.
  return apiFetch('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  }) as Promise<UserWithRole>;
};

export const getAll = <K extends ResourceKey>(resource: K): Promise<MockData[K]> => {
  // FIX: Cast the result of apiFetch to the specific generic type to ensure type safety downstream.
  return apiFetch(`/api/${resource}`) as Promise<MockData[K]>;
};

// This function gets the essential data for the dashboard and AI assistant.
export const getDashboardData = async (): Promise<{ proposals: Proposal[], rdos: RDO[], orders: Order[], invoices: Invoice[] }> => {
    const [proposals, rdos, orders, invoices] = await Promise.all([
        getAll('proposals'),
        getAll('rdos'),
        getAll('orders'),
        getAll('invoices'),
    ]);
    return { proposals, rdos, orders, invoices };
}


export const save = <K extends ResourceKey>(resource: K, item: any, isNew: boolean): Promise<any> => {
  if (isNew) {
    // Add new item
    return apiFetch(`/api/${resource}`, {
      method: 'POST',
      body: JSON.stringify(item),
    });
  } else {
    // Update existing item
    return apiFetch(`/api/${resource}/${item.id}`, {
      method: 'PUT',
      body: JSON.stringify(item),
    });
  }
};

// FIX: Make the function async and await the API call to correctly return Promise<void>.
export const remove = async (resource: ResourceKey, id: string): Promise<void> => {
  await apiFetch(`/api/${resource}/${id}`, {
    method: 'DELETE',
  });
};

// Kept for any component that might still call it, but deprecated.
export const getFullData = async (): Promise<MockData> => {
    console.warn("getFullData is deprecated. Use more specific data fetching functions.");
    const [
        proposals, rdos, orders, invoices, users, roles, clients, projects, people
    ] = await Promise.all([
        getAll('proposals'),
        getAll('rdos'),
        getAll('orders'),
        getAll('invoices'),
        getAll('users'),
        getAll('roles'),
        getAll('clients'),
        getAll('projects'),
        getAll('people'),
    ]);
    return { proposals, rdos, orders, invoices, users, roles, clients, projects, people };
}
