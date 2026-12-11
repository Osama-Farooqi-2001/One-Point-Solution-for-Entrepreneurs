import API from "./api";
import { mapProviderCard, normalizeList, roleToApiRole } from "./apiUtils";

function mapSearchResults(data) {
  return normalizeList(data).map(mapProviderCard);
}

export async function searchServices({ query = "", type = "", category = "", domain = "" } = {}) {
  const response = await API.get("/search/providers", {
    params: {
      q: query,
      role: type ? roleToApiRole(type) : "",
      category,
      domain,
    },
  });
  return mapSearchResults(response.data);
}

export async function searchAutocomplete(query, type = "", category = "", domain = "") {
  const response = await API.get("/search/autocomplete", {
    params: {
      q: query,
      role: type ? roleToApiRole(type) : "",
      category,
      domain,
    },
  });
  return normalizeList(response.data);
}

export async function fetchSearchFilters(role = "") {
  const response = await API.get("/search/filters", {
    params: role ? { role: roleToApiRole(role) } : {},
  });
  return response.data ?? { categories: [], domains: [], roles: [] };
}
